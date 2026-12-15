package com.devondeck.devondeck.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Poste;

public interface PosteRepository extends MongoRepository<Poste, String> {
}
