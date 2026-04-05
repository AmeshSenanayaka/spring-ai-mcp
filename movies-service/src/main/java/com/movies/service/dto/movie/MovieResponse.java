package com.movies.service.dto.movie;

import java.util.Set;

public record MovieResponse(
        Long id,
        String title,
        Integer releaseYear,
        String movieCover,
        Long directorId,
        String directorName,
        Set<Long> actorIds,
        Set<String> actorNames
) {
}
