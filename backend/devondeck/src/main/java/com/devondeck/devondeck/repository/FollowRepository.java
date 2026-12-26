package com.devondeck.devondeck.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.devondeck.devondeck.model.Follow;

public interface FollowRepository extends MongoRepository<Follow, String> {
    Optional<Follow> findByFollowerIdAndTargetOrganizationId(
            String followerId, String targetOrganizationId);
    List<Follow> findByTargetOrganizationId(String targetOrganizationId);
    List<Follow> findByFollowerId(String followerId);
    long countByTargetOrganizationId(String targetOrganizationId);
}
