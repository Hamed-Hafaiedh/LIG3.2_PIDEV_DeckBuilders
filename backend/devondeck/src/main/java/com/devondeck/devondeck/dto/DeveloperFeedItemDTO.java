package com.devondeck.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

public record DeveloperFeedItemDTO(
        String id,
        String type,
        String organisationId,
        String organisationNom,
        String titre,
        String description,
        LocalDateTime datePublication,
        List<String> competences,
        String typeContrat,
        String localisation,
        boolean teletravail,
        boolean followedOrganization) {
}
