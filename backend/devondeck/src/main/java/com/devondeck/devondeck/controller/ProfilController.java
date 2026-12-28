package com.devondeck.devondeck.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.CompetenceDto;
import com.devondeck.devondeck.dto.ProfilResponse;
import com.devondeck.devondeck.dto.ProfilUpdateRequest;
import com.devondeck.devondeck.service.ProfilService;
import com.devondeck.devondeck.model.TypeCompetence;

/**
 * Contrôleur REST permettant au développeur authentifié de modifier
 * son profil (PUT /developpeurs/me/profil) et de consulter le catalogue des compétences.
 */
@RestController
@RequestMapping("/developpeurs")
public class ProfilController {

    private final ProfilService profilService;

    public ProfilController(ProfilService profilService) {
        this.profilService = profilService;
    }

    @GetMapping("/me/profil-complet")
    public ResponseEntity<ProfilResponse> getProfilComplet(Authentication authentication) {
        return ResponseEntity.ok(profilService.getProfil(authentication.getName()));
    }

    @PostMapping("/me/profil")
    public ResponseEntity<?> creerMonProfil(Authentication authentication) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(profilService.creerProfil(authentication.getName()));
        } catch (ProfilService.ProfilAlreadyExistsException exception) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(java.util.Map.of("message", exception.getMessage()));
        }
    }

    @PutMapping("/me/profil")
    public ResponseEntity<ProfilResponse> modifierMonProfil(
            Authentication authentication,
            @RequestBody ProfilUpdateRequest request) {
        // L'identité du développeur provient uniquement du contexte de sécurité (token).
        ProfilResponse updated = profilService.gererProfil(authentication.getName(), request);
        return ResponseEntity.ok(updated);
    }

    @PutMapping("/me")
    public ResponseEntity<ProfilResponse> modifierMonCompte(
            Authentication authentication,
            @RequestBody AccountUpdateRequest request) {
        ProfilUpdateRequest account = new ProfilUpdateRequest(
                request.nom(), request.prenom(), request.adresse(), request.ville(),
                null, null, null);
        return ResponseEntity.ok(profilService.gererProfil(authentication.getName(), account));
    }

    @PutMapping("/me/profil/langages")
    public ResponseEntity<ProfilResponse> modifierLangages(
            Authentication authentication, @RequestBody SkillListRequest request) {
        return ResponseEntity.ok(profilService.gererProfil(authentication.getName(),
                new ProfilUpdateRequest(null, null, null, null, null, request.competences(), null)));
    }

    @PutMapping("/me/profil/competences")
    public ResponseEntity<ProfilResponse> modifierCompetences(
            Authentication authentication, @RequestBody SkillListRequest request) {
        return ResponseEntity.ok(profilService.gererProfil(authentication.getName(),
                new ProfilUpdateRequest(null, null, null, null, null, null, request.competences())));
    }

    @PutMapping("/me/profil/biographie")
    public ResponseEntity<ProfilResponse> modifierBiographie(
            Authentication authentication, @RequestBody BiographyRequest request) {
        return ResponseEntity.ok(profilService.gererProfil(authentication.getName(),
                new ProfilUpdateRequest(null, null, null, null, request.biographie(), null, null)));
    }

    @GetMapping("/competences")
    public ResponseEntity<List<CompetenceDto>> getCatalogueCompetences(
            @RequestParam(required = false) TypeCompetence type) {
        return ResponseEntity.ok(profilService.getCatalogueCompetences(type));
    }

    public record AccountUpdateRequest(String nom, String prenom, String adresse, String ville) {}
    public record SkillListRequest(List<String> competences) {}
    public record BiographyRequest(String biographie) {}
}
