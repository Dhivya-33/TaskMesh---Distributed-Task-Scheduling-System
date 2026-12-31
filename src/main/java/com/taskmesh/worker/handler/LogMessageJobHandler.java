package com.taskmesh.worker.handler;

import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class LogMessageJobHandler implements JobHandler {

    private static final Logger logger = LoggerFactory.getLogger(LogMessageJobHandler.class);

    @Override
    public String jobType() {
        return "LOG_MESSAGE";
    }

    @Override
    public void handle(JsonNode payload) {
        JsonNode message = payload == null ? null : payload.get("message");
        if (message == null || !message.isTextual()) {
            throw new IllegalArgumentException("LOG_MESSAGE payload requires a string 'message' field");
        }
        logger.info("TaskMesh job message: {}", message.asText());
    }
}
