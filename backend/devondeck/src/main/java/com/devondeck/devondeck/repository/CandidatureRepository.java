package com.devondeck.devondeck.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Candidature;

public interface CandidatureRepository extends MongoRepository<Candidature, String> {
    Optional<Candidature> findByPosteIdAndDeveloppeurId(String posteId, String developpeurId);
    List<Candidature> findByDeveloppeurIdOrderByDateCandidatureDesc(String developpeurId);
    Page<Candidature> findByDeveloppeurId(String developpeurId, Pageable pageable);
    List<Candidature> findByPosteIdOrderByDateCandidatureDesc(String posteId);
}
