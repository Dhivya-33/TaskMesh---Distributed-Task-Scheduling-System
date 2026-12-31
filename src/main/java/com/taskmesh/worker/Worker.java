package com.taskmesh.worker;

import com.taskmesh.worker.config.WorkerIdentity;
import com.taskmesh.worker.service.JobClaimer;
import com.taskmesh.worker.service.JobExecutor;
import com.taskmesh.worker.service.JobRecoveryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class Worker {

    private static final Logger logger = LoggerFactory.getLogger(Worker.class);

    private final WorkerIdentity workerIdentity;
    private final JobClaimer jobClaimer;
    private final JobExecutor jobExecutor;
    private final JobRecoveryService jobRecoveryService;
    private final Duration leaseDuration;

    public Worker(WorkerIdentity workerIdentity,
                  JobClaimer jobClaimer,
                  JobExecutor jobExecutor,
                  JobRecoveryService jobRecoveryService,
                  @Value("${taskmesh.worker.lease-duration:PT2M}") Duration leaseDuration) {
        if (leaseDuration.isZero() || leaseDuration.isNegative()) {
            throw new IllegalArgumentException("taskmesh.worker.lease-duration must be positive");
        }
        this.workerIdentity = workerIdentity;
        this.jobClaimer = jobClaimer;
        this.jobExecutor = jobExecutor;
        this.jobRecoveryService = jobRecoveryService;
        this.leaseDuration = leaseDuration;
        logger.info("TaskMesh worker {} started with lease duration {}", workerIdentity.id(), leaseDuration);
    }

    @Scheduled(fixedDelayString = "${taskmesh.worker.poll-interval:1000}")
    public void poll() {
        try {
            jobRecoveryService.failExhaustedExpiredJobs();
            jobClaimer.claimNext(workerIdentity.id(), leaseDuration.toMillis())
                    .ifPresent(jobExecutor::execute);
        } catch (Exception exception) {
            logger.error("Worker {} polling cycle failed", workerIdentity.id(), exception);
        }
    }
}
