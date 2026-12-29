package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.dto.ResultatMatching;
import com.devondeck.devondeck.model.Developpeur;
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

        MatchingCalculator.Calcul calcul =
                MatchingCalculator.calculer(
                        profil,
                        poste,
                        competenceRepository
                );

        boolean profilComplet = calcul.profilComplet();

        int pourcentage = profilComplet
                ? calcul.pourcentage()
                : 0;

        List<ResultatMatching.DetailCompetence> details =
                calcul.details().stream()
                        .map(detail ->
                                new ResultatMatching.DetailCompetence(
                                        detail.competenceId(),
                                        detail.nom(),
                                        detail.statut(),
                                        detail.poids(),
                                        detail.acquise()
                                ))
                        .toList();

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
}