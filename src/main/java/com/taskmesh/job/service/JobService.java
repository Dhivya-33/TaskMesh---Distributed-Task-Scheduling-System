package com.taskmesh.job.service;

import com.taskmesh.job.domain.JobStatus;
import com.taskmesh.job.dto.CreateJobRequest;
import com.taskmesh.job.dto.JobResponse;
import com.taskmesh.job.entity.Job;
import com.taskmesh.job.repository.JobRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class JobService {

    private static final int DEFAULT_PRIORITY = 0;
    private static final int DEFAULT_MAX_ATTEMPTS = 3;

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    @Transactional
    public JobResponse createJob(CreateJobRequest request) {
        Job job = Job.queued(
                request.jobType().trim(),
                request.payload(),
                request.priority() == null ? DEFAULT_PRIORITY : request.priority(),
                request.scheduledAt() == null ? Instant.now() : request.scheduledAt(),
                request.maxAttempts() == null ? DEFAULT_MAX_ATTEMPTS : request.maxAttempts()
        );
        return toResponse(jobRepository.save(job));
    }

    public Page<JobResponse> getJobs(Pageable pageable) {
        return jobRepository.findAll(pageable).map(JobService::toResponse);
    }

    public JobResponse getJob(UUID id) {
        return jobRepository.findById(id)
                .map(JobService::toResponse)
                .orElseThrow(() -> new JobNotFoundException(id));
    }

    public Page<JobResponse> getJobsByStatus(JobStatus status, Pageable pageable) {
        return jobRepository.findByStatus(status, pageable).map(JobService::toResponse);
    }

    @Transactional
    public void cancelJob(UUID id) {
        int updated = jobRepository.cancelIfQueued(
                id, JobStatus.QUEUED, JobStatus.CANCELLED, Instant.now());
        if (updated == 1) {
            return;
        }
        if (!jobRepository.existsById(id)) {
            throw new JobNotFoundException(id);
        }
        throw new JobNotCancellableException(id);
    }

    private static JobResponse toResponse(Job job) {
        return new JobResponse(
                job.getId(), job.getJobType(), job.getPayload(), job.getPriority(), job.getStatus(),
                job.getScheduledAt(), job.getAttempts(), job.getMaxAttempts(), job.getWorkerId(),
                job.getLockExpiresAt(), job.getCreatedAt(), job.getUpdatedAt(), job.getStartedAt(),
                job.getCompletedAt(), job.getLastError());
    }
}
