package com.devondeck.devondeck.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.ProfilProfessionnelDTO;
import com.devondeck.devondeck.service.DeveloperService;

@RestController
@RequestMapping({"/developers", "/developpeurs"})
public class DeveloperController {

    private final DeveloperService developerService;

    public DeveloperController(DeveloperService developerService) {
        this.developerService = developerService;
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(Authentication authentication) {
        DeveloperService.ProfileResponse response = developerService.getProfile(authentication.getName());
        if (response == null) {
            return profileNotFoundResponse();
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me/profil")
    public ResponseEntity<?> getProfilProfessionnel(Authentication authentication) {
        ProfilProfessionnelDTO profil = developerService.getProfilProfessionnel(authentication.getName());
        if (profil == null) {
            return profileNotFoundResponse();
        }
        return ResponseEntity.ok(profil);
    }

    @GetMapping("/search")
    public ResponseEntity<List<DeveloperService.DeveloperSearchView>> searchBySkills(
            @RequestParam(required = false) String q) {
        return ResponseEntity.ok(developerService.searchBySkills(q));
    }

    @GetMapping("/talents")
    public ResponseEntity<?> filtrerTalents(
            @RequestParam(required = false) String competences,
            @RequestParam(required = false) String ville,
            @RequestParam(required = false) String disponibilite) {
        return ResponseEntity.ok(developerService.filterDevelopers(
                competences, ville, disponibilite));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            Authentication authentication,
            @RequestBody ProfileRequest request) {
        DeveloperService.ProfileResponse response = developerService.updateProfile(
                authentication.getName(), request.bio(), request.languages(), request.skills());
        if (response == null) {
            return profileNotFoundResponse();
        }
        return ResponseEntity.ok(response);
    }

    private ResponseEntity<Map<String, String>> profileNotFoundResponse() {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                Map.of("message", "Profil développeur introuvable."));
    }

    public record ProfileRequest(String bio, List<String> languages, List<String> skills) {
    }
}
