package com.devondeck.devondeck.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Profil;

public interface ProfilRepository extends MongoRepository<Profil, String> {
    Optional<Profil> findByDeveloppeurId(String developpeurId);
}
