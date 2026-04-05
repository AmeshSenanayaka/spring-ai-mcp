package com.movies.service.dto.director;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DirectorRequest(
        @NotBlank(message = "Director name is required")
        @Size(max = 255, message = "Director name must be at most 255 characters")
        String name
) {
}
