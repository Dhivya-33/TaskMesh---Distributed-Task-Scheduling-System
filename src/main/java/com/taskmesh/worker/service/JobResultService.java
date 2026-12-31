package com.taskmesh.worker.service;

import com.taskmesh.worker.domain.ClaimedJob;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.sql.Timestamp;

@Service
public class JobResultService {

    private static final String COMPLETE_SQL = """
            UPDATE jobs
            SET status = 'SUCCEEDED',
                completed_at = CURRENT_TIMESTAMP,
                worker_id = NULL,
                lock_expires_at = NULL,
                last_error = NULL
            WHERE id = ?
              AND status = 'RUNNING'
              AND worker_id = ?
              AND lock_expires_at = ?
            """;

    private static final String FAIL_SQL = """
            UPDATE jobs
            SET status = CASE WHEN attempts < max_attempts THEN 'QUEUED' ELSE 'FAILED' END,
                scheduled_at = CASE
                    WHEN attempts < max_attempts
                    THEN CURRENT_TIMESTAMP + (CAST(? AS double precision) * INTERVAL '1 millisecond')
                    ELSE scheduled_at
                END,
                completed_at = CASE WHEN attempts < max_attempts THEN NULL ELSE CURRENT_TIMESTAMP END,
                worker_id = NULL,
                lock_expires_at = NULL,
                last_error = ?
            WHERE id = ?
              AND status = 'RUNNING'
              AND worker_id = ?
              AND lock_expires_at = ?
            """;

    private final JdbcTemplate jdbcTemplate;

    public JobResultService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public boolean markSucceeded(ClaimedJob job) {
        return jdbcTemplate.update(COMPLETE_SQL,
                job.id(), job.workerId(), Timestamp.from(job.lockExpiresAt())) == 1;
    }

    @Transactional
    public boolean markFailed(ClaimedJob job, String error, Duration retryDelay) {
        return jdbcTemplate.update(FAIL_SQL,
                retryDelay.toMillis(), error, job.id(), job.workerId(),
                Timestamp.from(job.lockExpiresAt())) == 1;
    }
}
