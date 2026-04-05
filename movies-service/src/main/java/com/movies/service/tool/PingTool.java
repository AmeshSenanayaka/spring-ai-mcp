package com.movies.service.tool;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

@Service
public class PingTool {

    @Tool(description = "Responds with 'pong' to confirm the MCP server is reachable and alive.")
    public String ping(@ToolParam(description = "Optional message to echo back alongside the pong response")
                           String message) {
        if (message == null || message.isBlank()) {
            return "pong";
        }
        return "pong: " + message;
    }
}
