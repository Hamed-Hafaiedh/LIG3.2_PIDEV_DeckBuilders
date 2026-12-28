package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.dto.ResultatMatching;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.ExigenceCompetence;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.ProfilRepository;

@Service
public class MatchingService {

    private final ProfilRepository profilRepository;
    private final CompetenceRepository competenceRepository;

    public MatchingService(
            ProfilRepository profilRepository,
            CompetenceRepository competenceRepository) {

        this.profilRepository = profilRepository;
        this.competenceRepository = competenceRepository;
    }

    public ResultatMatching calculer(
            Developpeur developpeur,
            Poste poste) {

        Profil profil = profilRepository
                .findByDeveloppeurId(developpeur.getId())
                .orElse(null);

        Set<String> competencesDeveloppeur = new HashSet<>();

        if (profil != null) {

            ajouterCompetences(
                    competencesDeveloppeur,
                    profil.getLangagesPrincipaux());

            ajouterCompetences(
                    competencesDeveloppeur,
                    profil.getCompetencesSupplementaires());
        }

        boolean profilComplet =
                profil != null && !competencesDeveloppeur.isEmpty();

        List<ResultatMatching.DetailCompetence> details =
                new ArrayList<>();

        List<ExigenceCompetence> exigences =
                poste.getExigences() == null
                        ? List.of()
                        : poste.getExigences();

        int poidsTotal = 0;
        int poidsAcquis = 0;

        for (ExigenceCompetence exigence : exigences) {

            Competence competence = competenceRepository
                    .findById(exigence.getCompetenceId())
                    .orElse(null);

            String nom = competence == null
                    ? null
                    : competence.getNom();

            int poids = exigence.getPoids() == null
                    ? 1
                    : exigence.getPoids();

            boolean acquise = nom != null
                    && competencesDeveloppeur.contains(
                            normaliser(nom));

            poidsTotal += poids;

            if (acquise) {
                poidsAcquis += poids;
            }

            details.add(
                    new ResultatMatching.DetailCompetence(
                            exigence.getCompetenceId(),
                            nom,
                            exigence.getStatut() == null
                                    ? null
                                    : exigence.getStatut().name(),
                            poids,
                            acquise
                    )
            );
        }

        int pourcentage;

        if (!profilComplet) {
            pourcentage = 0;
        } else if (poidsTotal == 0) {
            pourcentage = 100;
        } else {
            pourcentage = Math.round(
                    poidsAcquis * 100f / poidsTotal);
        }

        String message = profilComplet
                ? "Matching calculé avec succès."
                : "Complétez votre profil pour consulter votre matching.";

        return new ResultatMatching(
                pourcentage,
                LocalDateTime.now(),
                profilComplet,
                message,
                details
        );
    }

    private void ajouterCompetences(
            Set<String> destination,
            List<String> competences) {

        if (competences == null) {
            return;
        }

        for (String competence : competences) {

            String valeur = normaliser(competence);

            if (!valeur.isEmpty()) {
                destination.add(valeur);
            }
        }
    }

    private String normaliser(String valeur) {

        return valeur == null
                ? ""
                : valeur.trim().toLowerCase(Locale.ROOT);
    }
}