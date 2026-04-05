package com.movies.service.repository;

import com.movies.service.entity.Director;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DirectorRepository extends JpaRepository<Director, Long> {
    Optional<Director> findByNameIgnoreCase(String name);
}
