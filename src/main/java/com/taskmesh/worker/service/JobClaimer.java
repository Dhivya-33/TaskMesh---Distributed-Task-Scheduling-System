package com.taskmesh.worker.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskmesh.worker.domain.ClaimedJob;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class JobClaimer {

    private static final String CLAIM_SQL = """
            WITH candidate AS MATERIALIZED (
                SELECT id
                FROM jobs
                WHERE scheduled_at <= CURRENT_TIMESTAMP
                  AND attempts < max_attempts
                  AND (
                      status = 'QUEUED'
                      OR (status = 'RUNNING' AND lock_expires_at <= CURRENT_TIMESTAMP)
                  )
                ORDER BY priority DESC, scheduled_at ASC, created_at ASC
                LIMIT 1
                FOR UPDATE SKIP LOCKED
            )
            UPDATE jobs AS job
            SET status = 'RUNNING',
                worker_id = ?,
                lock_expires_at = CURRENT_TIMESTAMP + (CAST(? AS double precision) * INTERVAL '1 millisecond'),
                attempts = job.attempts + 1,
                started_at = COALESCE(job.started_at, CURRENT_TIMESTAMP),
                completed_at = NULL
            FROM candidate
            WHERE job.id = candidate.id
            RETURNING job.id, job.job_type, job.payload, job.attempts, job.max_attempts,
                      job.worker_id, job.lock_expires_at
            """;

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public JobClaimer(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public Optional<ClaimedJob> claimNext(String workerId, long leaseMillis) {
        if (leaseMillis <= 0) {
            throw new IllegalArgumentException("Lease duration must be positive");
        }
        List<ClaimedJob> claimed = jdbcTemplate.query(
                CLAIM_SQL, claimedJobRowMapper(), workerId, leaseMillis);
        return claimed.stream().findFirst();
    }

    private RowMapper<ClaimedJob> claimedJobRowMapper() {
        return (resultSet, rowNumber) -> {
            try {
                return new ClaimedJob(
                        resultSet.getObject("id", UUID.class),
                        resultSet.getString("job_type"),
                        objectMapper.readTree(resultSet.getString("payload")),
                        resultSet.getInt("attempts"),
                        resultSet.getInt("max_attempts"),
                        resultSet.getString("worker_id"),
                        resultSet.getTimestamp("lock_expires_at").toInstant());
            } catch (JsonProcessingException exception) {
                throw new SQLException("Could not read JSONB job payload", exception);
            }
        };
    }
}
