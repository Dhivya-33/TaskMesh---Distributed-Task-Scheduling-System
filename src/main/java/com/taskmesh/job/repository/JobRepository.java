package com.taskmesh.job.repository;

import com.taskmesh.job.domain.JobStatus;
import com.taskmesh.job.entity.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.UUID;

public interface JobRepository extends JpaRepository<Job, UUID> {

    Page<Job> findByStatus(JobStatus status, Pageable pageable);

    Page<Job> findByJobType(String jobType, Pageable pageable);

    @Modifying
    @Query("update Job j set j.status = :cancelled, j.completedAt = :completedAt " +
            "where j.id = :id and j.status = :queued")
    int cancelIfQueued(@Param("id") UUID id,
                       @Param("queued") JobStatus queued,
                       @Param("cancelled") JobStatus cancelled,
                       @Param("completedAt") Instant completedAt);
}
