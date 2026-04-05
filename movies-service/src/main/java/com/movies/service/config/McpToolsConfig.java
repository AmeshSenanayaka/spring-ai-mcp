package com.movies.service.config;

import com.movies.service.tool.PingTool;
import com.movies.service.tool.MovieCatalogTool;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.tool.method.MethodToolCallbackProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class McpToolsConfig {

    @Bean
    public ToolCallbackProvider pingToolProvider(PingTool pingTool, MovieCatalogTool movieCatalogTool) {
        return MethodToolCallbackProvider.builder()
                .toolObjects(pingTool, movieCatalogTool)
                .build();
    }
}
