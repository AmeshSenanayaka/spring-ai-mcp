package com.movies.service.dto.actor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ActorRequest(
        @NotBlank(message = "Actor name is required")
        @Size(max = 255, message = "Actor name must be at most 255 characters")
        String name
) {
}
