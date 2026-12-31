package com.taskmesh.worker.handler;

import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class UppercaseTextJobHandler implements JobHandler {

    private static final Logger logger = LoggerFactory.getLogger(UppercaseTextJobHandler.class);

    @Override
    public String jobType() {
        return "UPPERCASE_TEXT";
    }

    @Override
    public void handle(JsonNode payload) {
        JsonNode text = payload == null ? null : payload.get("text");
        if (text == null || !text.isTextual()) {
            throw new IllegalArgumentException("UPPERCASE_TEXT payload requires a string 'text' field");
        }
        logger.info("Uppercase job result: {}", text.asText().toUpperCase(Locale.ROOT));
    }
}
