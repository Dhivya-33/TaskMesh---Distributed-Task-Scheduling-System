-- Core job queue table. Workers claim due QUEUED jobs and reclaim RUNNING jobs
-- whose lease (lock_expires_at) has expired, using row-level locking/SKIP LOCKED.
CREATE TABLE jobs (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    job_type        varchar(200) NOT NULL,
    payload         jsonb NOT NULL,
    priority        integer NOT NULL DEFAULT 0,
    status          varchar(20) NOT NULL DEFAULT 'QUEUED',
    scheduled_at    timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    attempts        integer NOT NULL DEFAULT 0,
    max_attempts    integer NOT NULL DEFAULT 3,
    worker_id       varchar(200),
    lock_expires_at timestamptz,
    created_at      timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    started_at      timestamptz,
    completed_at    timestamptz,
    last_error      text,

    CONSTRAINT jobs_job_type_not_blank CHECK (length(btrim(job_type)) > 0),
    CONSTRAINT jobs_status_check CHECK (status IN ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED')),
    CONSTRAINT jobs_attempts_check CHECK (attempts >= 0 AND max_attempts > 0 AND attempts <= max_attempts),
    CONSTRAINT jobs_worker_lease_check CHECK (
        (status = 'RUNNING' AND worker_id IS NOT NULL AND lock_expires_at IS NOT NULL)
        OR (status <> 'RUNNING' AND worker_id IS NULL AND lock_expires_at IS NULL)
    ),
    CONSTRAINT jobs_completion_check CHECK (
        (status IN ('SUCCEEDED', 'FAILED', 'CANCELLED') AND completed_at IS NOT NULL)
        OR (status IN ('QUEUED', 'RUNNING') AND completed_at IS NULL)
    )
);

-- Prioritize urgent jobs, then older scheduled jobs. Partial indexes keep the
-- claim path small as completed jobs accumulate.
CREATE INDEX jobs_ready_claim_idx
    ON jobs (priority DESC, scheduled_at ASC, created_at ASC)
    WHERE status = 'QUEUED';

-- Supports lease-expiry scans used to recover work from crashed workers.
CREATE INDEX jobs_expired_lease_idx
    ON jobs (lock_expires_at ASC)
    WHERE status = 'RUNNING';

-- Supports operational filtering by type and lifecycle state.
CREATE INDEX jobs_type_status_created_idx
    ON jobs (job_type, status, created_at DESC);

CREATE FUNCTION set_jobs_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

CREATE TRIGGER jobs_set_updated_at
    BEFORE UPDATE ON jobs
    FOR EACH ROW
    EXECUTE FUNCTION set_jobs_updated_at();
