package com.devondeck.devondeck.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Poste;

public interface PosteRepository extends MongoRepository<Poste, String> {
    List<Poste> findAllByOrderByDatePublicationDesc();
    List<Poste> findByOrganisationIdOrderByDatePublicationDesc(String organisationId);
    Page<Poste> findByOrganisationId(String organisationId, Pageable pageable);
}