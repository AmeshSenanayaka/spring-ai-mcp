package com.movies.service.repository;

import com.movies.service.entity.Movie;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MovieRepository extends JpaRepository<Movie, Long> {

    @Override
    @EntityGraph(attributePaths = {"director", "actors"})
    List<Movie> findAll();

    @Override
    @EntityGraph(attributePaths = {"director", "actors"})
    Optional<Movie> findById(Long id);

    @EntityGraph(attributePaths = {"director", "actors"})
    List<Movie> findByActors_Id(Long actorId);

    @EntityGraph(attributePaths = {"director", "actors"})
    List<Movie> findByActors_NameContainingIgnoreCase(String actorName);

    @EntityGraph(attributePaths = {"director", "actors"})
    List<Movie> findByDirector_Id(Long directorId);

    @EntityGraph(attributePaths = {"director", "actors"})
    List<Movie> findByDirector_NameContainingIgnoreCase(String directorName);

    @EntityGraph(attributePaths = {"director", "actors"})
    List<Movie> findByReleaseYearOrderByTitleAsc(Integer releaseYear);

    Optional<Movie> findByTitleIgnoreCaseAndReleaseYear(String title, Integer releaseYear);
}
