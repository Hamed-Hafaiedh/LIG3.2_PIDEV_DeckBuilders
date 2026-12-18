package com.devondeck.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.devondeck.devondeck.model.StatutExigence;

public record PosteDetailDTO(
        String id,
        String titre,
        String description,
        LocalDateTime datePublication,
        List<ExigenceDTO> exigences) {

    public record ExigenceDTO(
            String competenceId,
            String competence,
            StatutExigence statut,
            Integer poids) {
    }
}
