package com.devondeck.devondeck.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@RestController
@RequestMapping("/developers")
public class DeveloperController {

    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;

    public DeveloperController(
            UtilisateurRepository utilisateurRepository,
            ProfilRepository profilRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.profilRepository = profilRepository;
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication authentication) {
        Developpeur developer = findDeveloper(authentication);
        if (developer == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    java.util.Map.of("message", "Profil développeur introuvable."));
        }

        Profil profile = profilRepository.findByDeveloppeurId(developer.getId()).orElseGet(() -> {
            Profil created = new Profil();
            created.setDeveloppeurId(developer.getId());
            return profilRepository.save(created);
        });
        return ResponseEntity.ok(toResponse(profile));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            Authentication authentication,
            @RequestBody ProfileRequest request) {
        Developpeur developer = findDeveloper(authentication);
        if (developer == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    java.util.Map.of("message", "Profil développeur introuvable."));
        }

        Profil profile = profilRepository.findByDeveloppeurId(developer.getId()).orElseGet(() -> {
            Profil created = new Profil();
            created.setDeveloppeurId(developer.getId());
            return created;
        });
        profile.setBiographie(request.bio());
        profile.setLangagesPrincipaux(safeList(request.languages()));
        profile.setCompetencesSupplementaires(safeList(request.skills()));
        return ResponseEntity.ok(toResponse(profilRepository.save(profile)));
    }

    private Developpeur findDeveloper(Authentication authentication) {
        return utilisateurRepository.findByEmail(authentication.getName())
                .filter(Developpeur.class::isInstance)
                .map(Developpeur.class::cast)
                .orElse(null);
    }

    private ProfileResponse toResponse(Profil profile) {
        return new ProfileResponse(
                profile.getBiographie(),
                safeList(profile.getLangagesPrincipaux()),
                safeList(profile.getCompetencesSupplementaires()));
    }

    private List<String> safeList(List<String> values) {
        return values == null ? List.of() : values;
    }

    public record ProfileRequest(String bio, List<String> languages, List<String> skills) {
    }

    public record ProfileResponse(String bio, List<String> languages, List<String> skills) {
    }
}
