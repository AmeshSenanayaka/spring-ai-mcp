package com.mcp.client.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ChatAssistantConfiguration {

	@Bean
	public ChatClient chatClient(ChatClient.Builder chatClientBuilder,
			ObjectProvider<ToolCallbackProvider> toolCallbackProviders) {
		ChatClient.Builder builder = chatClientBuilder;
		for (ToolCallbackProvider provider : toolCallbackProviders) {
			builder = builder.defaultToolCallbacks(provider);
		}
		return builder.defaultSystem(
				"You help answer questions using MCP tools. When a tool returns markdown (especially movie tables), "
						+ "present that content to the user with only light edits—do not reorder rows or change the table structure.")
				.build();
	}
}
