package com.taskmesh.job.service;

import java.util.UUID;

public class JobNotCancellableException extends RuntimeException {
    public JobNotCancellableException(UUID id) {
        super("Job can only be cancelled while it is QUEUED: " + id);
    }
}
