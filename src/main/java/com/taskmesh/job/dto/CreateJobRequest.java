package com.taskmesh.job.dto;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record CreateJobRequest(
        @NotBlank @Size(max = 200) String jobType,
        @NotNull JsonNode payload,
        @Min(0) Integer priority,
        Instant scheduledAt,
        @Min(1) Integer maxAttempts
) {
}
