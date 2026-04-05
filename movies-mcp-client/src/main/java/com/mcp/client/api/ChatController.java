package com.mcp.client.api;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.MediaType;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(path = "/api/chat", produces = MediaType.APPLICATION_JSON_VALUE)
public class ChatController {

	private final ChatClient chatClient;

	public ChatController(ChatClient chatClient) {
		this.chatClient = chatClient;
	}

	@PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
	public ChatResponse chat(@RequestBody ChatRequest request) {
		if (request == null || !StringUtils.hasText(request.message())) {
			return new ChatResponse("Please send a non-empty \"message\" field.");
		}
		String content = chatClient.prompt()
				.user(request.message())
				.call()
				.content();
		return new ChatResponse(content);
	}
}
