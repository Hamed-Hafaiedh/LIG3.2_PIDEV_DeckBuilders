package com.devondeck.devondeck.dto;

import com.devondeck.devondeck.model.TypeCompetence;

/**
 * Représente une compétence du catalogue avec sa catégorie (LANGAGE, FRAMEWORK, BIBLIOTHEQUE).
 */
public record CompetenceDto(
        String id,
        String nom,
        TypeCompetence type) {
}
