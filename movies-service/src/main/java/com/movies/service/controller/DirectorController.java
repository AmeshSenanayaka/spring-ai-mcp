package com.movies.service.controller;

import com.movies.service.dto.director.DirectorRequest;
import com.movies.service.dto.director.DirectorResponse;
import com.movies.service.service.DirectorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/directors")
public class DirectorController {

    private final DirectorService directorService;

    public DirectorController(DirectorService directorService) {
        this.directorService = directorService;
    }

    @GetMapping
    public List<DirectorResponse> getAll() {
        return directorService.findAll();
    }

    @GetMapping("/{id}")
    public DirectorResponse getById(@PathVariable Long id) {
        return directorService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DirectorResponse create(@Valid @RequestBody DirectorRequest request) {
        return directorService.create(request);
    }

    @PutMapping("/{id}")
    public DirectorResponse update(@PathVariable Long id, @Valid @RequestBody DirectorRequest request) {
        return directorService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        directorService.delete(id);
    }
}
