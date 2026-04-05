package com.movies.service.service;

import com.movies.service.dto.actor.ActorRequest;
import com.movies.service.dto.actor.ActorResponse;
import com.movies.service.entity.Actor;
import com.movies.service.exception.ResourceNotFoundException;
import com.movies.service.repository.ActorRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ActorService {

    private final ActorRepository actorRepository;

    public ActorService(ActorRepository actorRepository) {
        this.actorRepository = actorRepository;
    }

    public List<ActorResponse> findAll() {
        return actorRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public ActorResponse findById(Long id) {
        Actor actor = actorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Actor not found with id: " + id));
        return toResponse(actor);
    }

    public ActorResponse create(ActorRequest request) {
        Actor actor = new Actor();
        actor.setName(request.name());
        return toResponse(actorRepository.save(actor));
    }

    public ActorResponse update(Long id, ActorRequest request) {
        Actor actor = actorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Actor not found with id: " + id));
        actor.setName(request.name());
        return toResponse(actorRepository.save(actor));
    }

    public void delete(Long id) {
        if (!actorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Actor not found with id: " + id);
        }
        actorRepository.deleteById(id);
    }

    private ActorResponse toResponse(Actor actor) {
        return new ActorResponse(actor.getId(), actor.getName());
    }
}
