package com.taskmesh.worker.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.util.UUID;

@Configuration
@EnableScheduling
public class WorkerConfiguration {

    @Bean
    public WorkerIdentity workerIdentity(@Value("${taskmesh.worker.id:}") String configuredId) {
        String workerId = configuredId == null ? "" : configuredId.trim();
        if (workerId.isEmpty()) {
            workerId = "worker-" + UUID.randomUUID();
        }
        if (workerId.length() > 200) {
            throw new IllegalArgumentException("taskmesh.worker.id must be at most 200 characters");
        }
        return new WorkerIdentity(workerId);
    }
}
