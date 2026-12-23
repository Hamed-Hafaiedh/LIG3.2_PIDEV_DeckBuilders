package com.devondeck.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.devondeck.devondeck.model.StatutExigence;

public record PosteDetailDTO(
        String id,
        String titre,
        String description,
        LocalDateTime datePublication,
        String organisationId,
        String organisationNom,
        String organisationLogoUrl,
        String typeContrat,
        String localisation,
        boolean teletravail,
        List<ExigenceDTO> exigences) {

    public PosteDetailDTO(
            String id, String titre, String description, LocalDateTime datePublication, List<ExigenceDTO> exigences) {
        this(id, titre, description, datePublication, null, null, null, null, null, false, exigences);
    }

    public record ExigenceDTO(
            String competenceId,
            String competence,
            StatutExigence statut,
            Integer poids) {
    }
}
