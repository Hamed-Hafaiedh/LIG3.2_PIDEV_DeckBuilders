package com.devondeck.devondeck.dto;

import java.util.List;

public record SkillGapDTO(
        String posteId,
        int nombreExigences,
        int nombreCompetencesPossedees,
        int pourcentageCorrespondance,
        List<SkillGapItemDTO> competencesCorrespondantes,
        List<SkillGapItemDTO> competencesManquantes) {

    public record SkillGapItemDTO(
            String competenceId,
            String competence,
            String statut,
            Integer poids) {
    }
}
