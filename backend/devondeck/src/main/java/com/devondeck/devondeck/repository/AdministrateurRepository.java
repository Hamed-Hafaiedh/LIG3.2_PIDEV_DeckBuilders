package com.devondeck.devondeck.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Administrateur;

public interface AdministrateurRepository extends MongoRepository<Administrateur, String> {
    Optional<Administrateur> findByEmail(String email);
}
