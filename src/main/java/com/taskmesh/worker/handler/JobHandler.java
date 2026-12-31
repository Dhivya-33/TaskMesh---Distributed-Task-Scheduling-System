package com.taskmesh.worker.handler;

import com.fasterxml.jackson.databind.JsonNode;

public interface JobHandler {

    String jobType();

    void handle(JsonNode payload) throws Exception;
}
