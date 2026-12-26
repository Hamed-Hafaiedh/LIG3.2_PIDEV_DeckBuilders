package com.devondeck.devondeck.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Publication;

public interface PublicationRepository extends MongoRepository<Publication, String> {
    List<Publication> findByOrganisationIdOrderByDatePublicationDesc(String organisationId);
    Page<Publication> findAllByOrderByDatePublicationDesc(Pageable pageable);
}
