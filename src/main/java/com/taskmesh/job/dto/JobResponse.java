package com.taskmesh.job.dto;

import com.fasterxml.jackson.databind.JsonNode;
import com.taskmesh.job.domain.JobStatus;

import java.time.Instant;
import java.util.UUID;

public record JobResponse(
        UUID id,
        String jobType,
        JsonNode payload,
        int priority,
        JobStatus status,
        Instant scheduledAt,
        int attempts,
        int maxAttempts,
        String workerId,
        Instant lockExpiresAt,
        Instant createdAt,
        Instant updatedAt,
        Instant startedAt,
        Instant completedAt,
        String lastError
) {
}
