package com.movies.service.dto.movie;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record MovieRequest(
        @NotBlank(message = "Movie title is required")
        @Size(max = 255, message = "Movie title must be at most 255 characters")
        String title,
        @Min(value = 1888, message = "Release year must be greater than or equal to 1888")
        @Max(value = 3000, message = "Release year must be less than or equal to 3000")
        Integer releaseYear,
        String movieCover,
        @NotNull(message = "directorId is required")
        Long directorId,
        Set<Long> actorIds
) {
}
