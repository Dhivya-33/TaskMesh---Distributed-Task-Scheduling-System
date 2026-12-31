package com.taskmesh.worker.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobRecoveryService {

    private static final String FAIL_EXHAUSTED_SQL = """
            WITH expired AS MATERIALIZED (
                SELECT id
                FROM jobs
                WHERE status = 'RUNNING'
                  AND lock_expires_at <= CURRENT_TIMESTAMP
                  AND attempts >= max_attempts
                ORDER BY lock_expires_at ASC
                FOR UPDATE SKIP LOCKED
            )
            UPDATE jobs AS job
            SET status = 'FAILED',
                completed_at = CURRENT_TIMESTAMP,
                worker_id = NULL,
                lock_expires_at = NULL,
                last_error = COALESCE(job.last_error, 'Worker lease expired after maximum attempts')
            FROM expired
            WHERE job.id = expired.id
            """;

    private final JdbcTemplate jdbcTemplate;

    public JobRecoveryService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public int failExhaustedExpiredJobs() {
        return jdbcTemplate.update(FAIL_EXHAUSTED_SQL);
    }
}
