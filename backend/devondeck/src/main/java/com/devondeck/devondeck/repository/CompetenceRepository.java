package com.devondeck.devondeck.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Competence;

public interface CompetenceRepository extends MongoRepository<Competence, String> {
}
