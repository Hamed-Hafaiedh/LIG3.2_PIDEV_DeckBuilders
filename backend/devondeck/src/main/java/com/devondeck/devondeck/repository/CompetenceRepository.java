package com.devondeck.devondeck.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.TypeCompetence;

public interface CompetenceRepository extends MongoRepository<Competence, String> {
    Optional<Competence> findByNomIgnoreCase(String nom);

    List<Competence> findByType(TypeCompetence type);
}
