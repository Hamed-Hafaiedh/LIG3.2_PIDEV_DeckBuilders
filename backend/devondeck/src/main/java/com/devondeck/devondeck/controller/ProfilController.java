package com.devondeck.devondeck.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.CompetenceDto;
import com.devondeck.devondeck.dto.ProfilResponse;
import com.devondeck.devondeck.dto.ProfilUpdateRequest;
import com.devondeck.devondeck.service.ProfilService;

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

    @PutMapping("/me/profil")
    public ResponseEntity<ProfilResponse> modifierMonProfil(
            Authentication authentication,
            @RequestBody ProfilUpdateRequest request) {
        // L'identité du développeur provient uniquement du contexte de sécurité (token).
        ProfilResponse updated = profilService.gererProfil(authentication.getName(), request);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/competences")
    public ResponseEntity<List<CompetenceDto>> getCatalogueCompetences() {
        return ResponseEntity.ok(profilService.getCatalogueCompetences());
    }
}
