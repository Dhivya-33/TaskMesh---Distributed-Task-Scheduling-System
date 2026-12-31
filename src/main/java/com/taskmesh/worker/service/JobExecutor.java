package com.taskmesh.worker.service;

import com.taskmesh.worker.domain.ClaimedJob;
import com.taskmesh.worker.handler.JobHandler;
import com.taskmesh.worker.handler.JobHandlerRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class JobExecutor {

    private static final Logger logger = LoggerFactory.getLogger(JobExecutor.class);
    private static final long MAX_RETRY_DELAY_SECONDS = 300;

    private final JobHandlerRegistry handlerRegistry;
    private final JobResultService jobResultService;

    public JobExecutor(JobHandlerRegistry handlerRegistry, JobResultService jobResultService) {
        this.handlerRegistry = handlerRegistry;
        this.jobResultService = jobResultService;
    }

    public void execute(ClaimedJob job) {
        try {
            JobHandler handler = handlerRegistry.getRequired(job.jobType());
            handler.handle(job.payload());
        } catch (Exception exception) {
            recordFailure(job, exception);
            return;
        }

        try {
            if (!jobResultService.markSucceeded(job)) {
                logger.info("Ignoring success from stale worker for job {}", job.id());
                return;
            }
            logger.info("Job {} completed successfully", job.id());
        } catch (Exception exception) {
            logger.error("Could not record success for job {}; lease recovery will handle it",
                    job.id(), exception);
        }
    }

    private void recordFailure(ClaimedJob job, Exception exception) {
        String error = errorMessage(exception);
        Duration retryDelay = retryDelay(job.attempts());
        try {
            if (!jobResultService.markFailed(job, error, retryDelay)) {
                logger.info("Ignoring failure from stale worker for job {}", job.id());
                return;
            }
            if (job.attempts() < job.maxAttempts()) {
                logger.warn("Job {} failed and will retry in {} ms: {}",
                        job.id(), retryDelay.toMillis(), error);
            } else {
                logger.error("Job {} failed after {} attempts: {}",
                        job.id(), job.attempts(), error);
            }
        } catch (Exception resultException) {
            logger.error("Could not record failure for job {}; lease recovery will handle it",
                    job.id(), resultException);
        }
    }

    private static Duration retryDelay(int attempts) {
        int exponent = Math.min(Math.max(attempts - 1, 0), 6);
        long seconds = Math.min(MAX_RETRY_DELAY_SECONDS, 5L << exponent);
        return Duration.ofSeconds(seconds);
    }

    private static String errorMessage(Exception exception) {
        String message = exception.getMessage();
        String error = exception.getClass().getSimpleName()
                + (message == null || message.isBlank() ? "" : ": " + message);
        return error.length() <= 4000 ? error : error.substring(0, 4000);
    }
}
