package com.devondeck.devondeck.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;
import com.devondeck.devondeck.service.MatchingService;

@RestController
public class MatchingController {

    private final MatchingService matchingService;
    private final PosteRepository posteRepository;
    private final UtilisateurRepository utilisateurRepository;

    public MatchingController(
            MatchingService matchingService,
            PosteRepository posteRepository,
            UtilisateurRepository utilisateurRepository) {

        this.matchingService = matchingService;
        this.posteRepository = posteRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping("/postes/{id}/matching")
    public ResponseEntity<?> getMatching(
            @PathVariable String id,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Authentification requise."));
        }

        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (!(utilisateur instanceof Developpeur developpeur)) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message",
                            "Accès réservé aux développeurs."));
        }

        Poste poste = posteRepository
                .findById(id)
                .orElse(null);

        if (poste == null) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message",
                            "Poste introuvable."));
        }

        return ResponseEntity.ok(
                matchingService.calculer(developpeur, poste));
    }
}