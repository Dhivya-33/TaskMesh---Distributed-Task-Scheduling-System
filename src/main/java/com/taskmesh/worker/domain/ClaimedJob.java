package com.taskmesh.worker.domain;

import com.fasterxml.jackson.databind.JsonNode;

import java.time.Instant;
import java.util.UUID;

public record ClaimedJob(
        UUID id,
        String jobType,
        JsonNode payload,
        int attempts,
        int maxAttempts,
        String workerId,
        Instant lockExpiresAt
) {
}
