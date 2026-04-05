package com.movies.service.service;

import com.movies.service.dto.movie.MovieRequest;
import com.movies.service.dto.movie.MovieResponse;
import com.movies.service.entity.Actor;
import com.movies.service.entity.Director;
import com.movies.service.entity.Movie;
import com.movies.service.exception.ResourceNotFoundException;
import com.movies.service.repository.ActorRepository;
import com.movies.service.repository.DirectorRepository;
import com.movies.service.repository.MovieRepository;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final DirectorRepository directorRepository;
    private final ActorRepository actorRepository;

    public MovieService(MovieRepository movieRepository,
                        DirectorRepository directorRepository,
                        ActorRepository actorRepository) {
        this.movieRepository = movieRepository;
        this.directorRepository = directorRepository;
        this.actorRepository = actorRepository;
    }

    public List<MovieResponse> findAll() {
        return movieRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public MovieResponse findById(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + id));
        return toResponse(movie);
    }

    public MovieResponse create(MovieRequest request) {
        Movie movie = new Movie();
        applyRequest(movie, request);
        return toResponse(movieRepository.save(movie));
    }

    public MovieResponse update(Long id, MovieRequest request) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + id));
        applyRequest(movie, request);
        return toResponse(movieRepository.save(movie));
    }

    public void delete(Long id) {
        if (!movieRepository.existsById(id)) {
            throw new ResourceNotFoundException("Movie not found with id: " + id);
        }
        movieRepository.deleteById(id);
    }

    private void applyRequest(Movie movie, MovieRequest request) {
        Director director = directorRepository.findById(request.directorId())
                .orElseThrow(() -> new ResourceNotFoundException("Director not found with id: " + request.directorId()));

        Set<Long> actorIds = request.actorIds() == null ? Set.of() : request.actorIds();
        Set<Actor> actors = new HashSet<>();
        for (Long actorId : actorIds) {
            Actor actor = actorRepository.findById(actorId)
                    .orElseThrow(() -> new ResourceNotFoundException("Actor not found with id: " + actorId));
            actors.add(actor);
        }

        movie.setTitle(request.title());
        movie.setReleaseYear(request.releaseYear());
        movie.setMovieCover(request.movieCover());
        movie.setDirector(director);
        movie.setActors(actors);
    }

    private MovieResponse toResponse(Movie movie) {
        Set<Long> actorIds = movie.getActors().stream().map(Actor::getId).collect(java.util.stream.Collectors.toSet());
        Set<String> actorNames = movie.getActors().stream().map(Actor::getName).collect(java.util.stream.Collectors.toSet());

        return new MovieResponse(
                movie.getId(),
                movie.getTitle(),
                movie.getReleaseYear(),
                movie.getMovieCover(),
                movie.getDirector().getId(),
                movie.getDirector().getName(),
                actorIds,
                actorNames
        );
    }
}
