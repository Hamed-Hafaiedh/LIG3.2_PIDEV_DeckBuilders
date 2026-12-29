package com.devondeck.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

public record MatchingDTO(
        int pourcentage,
        LocalDateTime dateCalcul,
        List<DetailCompetence> details) {
    public record DetailCompetence(
            String competence,
            boolean possede,
            int poids,
            String statut) {}
}
