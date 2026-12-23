package com.devondeck.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PosteResumeDTO(
        String id,
        String titre,
        String description,
        LocalDateTime datePublication,
        List<String> competences,
        String organisationId,
        String organisationNom,
        String organisationLogoUrl,
        String typeContrat,
        String localisation,
        boolean teletravail) {
    public PosteResumeDTO(
            String id, String titre, String description, LocalDateTime datePublication, List<String> competences) {
        this(id, titre, description, datePublication, competences, null, null, null, null, null, false);
    }
}
