package com.taskmesh.worker.handler;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
public class JobHandlerRegistry {

    private final Map<String, JobHandler> handlers;

    public JobHandlerRegistry(List<JobHandler> registeredHandlers) {
        this.handlers = registeredHandlers.stream().collect(Collectors.toUnmodifiableMap(
                handler -> handler.jobType().trim().toUpperCase(Locale.ROOT),
                Function.identity(),
                (first, duplicate) -> {
                    throw new IllegalStateException("Duplicate job handler for type: " + first.jobType());
                }));
    }

    public JobHandler getRequired(String jobType) {
        JobHandler handler = handlers.get(jobType.trim().toUpperCase(Locale.ROOT));
        if (handler == null) {
            throw new IllegalArgumentException("No handler registered for job type: " + jobType);
        }
        return handler;
    }
}
