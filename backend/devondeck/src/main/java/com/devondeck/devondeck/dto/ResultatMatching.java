package com.devondeck.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ResultatMatching(
        int pourcentage,
        LocalDateTime dateCalcul,
        boolean profilComplet,
        String message,
        List<DetailCompetence> details
) {

    public record DetailCompetence(
            String competenceId,
            String competence,
            String statut,
            int poids,
            boolean acquise
    ) {
    }
}