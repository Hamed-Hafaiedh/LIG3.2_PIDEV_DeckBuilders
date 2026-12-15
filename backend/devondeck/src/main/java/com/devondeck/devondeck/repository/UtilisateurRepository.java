package com.devondeck.devondeck.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Utilisateur;

public interface UtilisateurRepository extends MongoRepository<Utilisateur, String> {
    Optional<Utilisateur> findByEmail(String email);
    boolean existsByEmail(String email);
}
