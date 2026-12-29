package com.devondeck.devondeck.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.ExigenceCompetence;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.CompetenceRepository;

public final class MatchingCalculator {

    private MatchingCalculator() {
    }

    public static Calcul calculer(
            Profil profil,
            Poste poste,
            CompetenceRepository repository) {

        Set<String> competences = new HashSet<>();

        if (profil != null) {
            ajouter(competences, profil.getLangagesPrincipaux());
            ajouter(competences, profil.getCompetencesSupplementaires());
        }

        List<ExigenceCompetence> exigences =
                poste.getExigences() == null
                        ? List.of()
                        : poste.getExigences();

        List<Detail> details = new ArrayList<>();

        int poidsTotal = 0;
        int poidsAcquis = 0;

        for (ExigenceCompetence exigence : exigences) {

            Competence competence = repository
                    .findById(exigence.getCompetenceId())
                    .orElse(null);

            String nom = competence == null
                    ? null : competence.getNom();

            Integer poidsOriginal = exigence.getPoids();

            int poids = poidsOriginal == null
                    ? 1 : poidsOriginal;

            boolean acquise = nom != null
                    && competences.contains(normaliser(nom));

            poidsTotal += poids;

            if (acquise) {
                poidsAcquis += poids;
            }

            details.add(new Detail(
                    exigence.getCompetenceId(),
                    nom,
                    exigence.getStatut() == null
                            ? null
                            : exigence.getStatut().name(),
                    poidsOriginal,
                    poids,
                    acquise
            ));
        }

        int pourcentage = poidsTotal == 0
                ? 100
                : Math.round(poidsAcquis * 100f / poidsTotal);

        return new Calcul(
                !competences.isEmpty(),
                pourcentage,
                details
        );
    }

    private static void ajouter(
            Set<String> destination,
            List<String> valeurs) {

        if (valeurs == null) {
            return;
        }

        for (String valeur : valeurs) {
            String competence = normaliser(valeur);

            if (!competence.isEmpty()) {
                destination.add(competence);
            }
        }
    }

    private static String normaliser(String valeur) {
        return valeur == null
                ? ""
                : valeur.trim().toLowerCase(Locale.ROOT);
    }

    public record Calcul(
            boolean profilComplet,
            int pourcentage,
            List<Detail> details) {
    }

    public record Detail(
            String competenceId,
            String nom,
            String statut,
            Integer poidsOriginal,
            int poids,
            boolean acquise) {
    }
}