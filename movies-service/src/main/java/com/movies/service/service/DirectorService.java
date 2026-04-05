package com.movies.service.service;

import com.movies.service.dto.director.DirectorRequest;
import com.movies.service.dto.director.DirectorResponse;
import com.movies.service.entity.Director;
import com.movies.service.exception.ResourceNotFoundException;
import com.movies.service.repository.DirectorRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DirectorService {

    private final DirectorRepository directorRepository;

    public DirectorService(DirectorRepository directorRepository) {
        this.directorRepository = directorRepository;
    }

    public List<DirectorResponse> findAll() {
        return directorRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public DirectorResponse findById(Long id) {
        Director director = directorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Director not found with id: " + id));
        return toResponse(director);
    }

    public DirectorResponse create(DirectorRequest request) {
        Director director = new Director();
        director.setName(request.name());
        return toResponse(directorRepository.save(director));
    }

    public DirectorResponse update(Long id, DirectorRequest request) {
        Director director = directorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Director not found with id: " + id));
        director.setName(request.name());
        return toResponse(directorRepository.save(director));
    }

    public void delete(Long id) {
        if (!directorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Director not found with id: " + id);
        }
        directorRepository.deleteById(id);
    }

    private DirectorResponse toResponse(Director director) {
        return new DirectorResponse(director.getId(), director.getName());
    }
}
