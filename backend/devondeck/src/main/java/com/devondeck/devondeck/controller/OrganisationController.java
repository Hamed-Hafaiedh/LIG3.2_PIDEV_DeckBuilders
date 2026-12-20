package com.devondeck.devondeck.controller;

import java.util.Map;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.UtilisateurRepository;
import com.devondeck.devondeck.service.OrganisationService;

@RestController
@RequestMapping("/organisations")
public class OrganisationController {

    private final OrganisationService organisationService;
    private final UtilisateurRepository utilisateurRepository;

    public OrganisationController(
            OrganisationService organisationService,
            UtilisateurRepository utilisateurRepository) {

        this.organisationService = organisationService;
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping({"/me", "/profile"})
    public ResponseEntity<?> getProfile(
            Authentication authentication) {

        Organisation organisation =
                getOrganisationConnectee(authentication);

        if (organisation == null) {
            return accesRefuse();
        }

        return ResponseEntity.ok(
                OrganisationResponse.from(organisation));
    }

    @PutMapping({"/me", "/profile"})
    public ResponseEntity<?> modifierCompte(
            Authentication authentication,
            @RequestBody OrganisationRequest request) {

        Organisation organisation =
                getOrganisationConnectee(authentication);

        if (organisation == null) {
            return accesRefuse();
        }

        if (request.nomOrganisation() == null
                || request.nomOrganisation().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Le nom de l'organisation est obligatoire"));
        }

        if (request.email() == null
                || !organisation.getEmail().equals(
                    request.email().trim().toLowerCase(Locale.ROOT))) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "La modification de l'adresse e-mail n'est pas autorisee"));
        }

        try {
            Organisation result =
                    organisationService.modifierCompte(
                            organisation.getId(),
                            request.nomOrganisation().trim(),
                            request.contact(),
                            organisation.getEmail(),
                            request.adresse(),
                            request.ville());

            return ResponseEntity.ok(
                    OrganisationResponse.from(result));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }

    private Organisation getOrganisationConnectee(
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return null;
        }

        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (utilisateur instanceof Organisation organisation) {
            return organisation;
        }

        return null;
    }

    private ResponseEntity<?> accesRefuse() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Acces refuse"));
    }

    public record OrganisationRequest(
            String nomOrganisation,
            String contact,
            String email,
            String adresse,
            String ville) {
    }

    public record OrganisationResponse(
            String id,
            String nomOrganisation,
            String contact,
            String email,
            String adresse,
            String ville) {

        public static OrganisationResponse from(
                Organisation organisation) {

            return new OrganisationResponse(
                    organisation.getId(),
                    organisation.getNomOrganisation(),
                    organisation.getContact(),
                    organisation.getEmail(),
                    organisation.getAdresse(),
                    organisation.getVille());
        }
    }
}