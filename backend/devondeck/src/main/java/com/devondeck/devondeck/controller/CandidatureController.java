package com.devondeck.devondeck.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.service.CandidatureService;

@RestController
@RequestMapping("/candidatures")
public class CandidatureController {
    private final CandidatureService candidatureService;

    public CandidatureController(CandidatureService candidatureService) {
        this.candidatureService = candidatureService;
    }

    @PostMapping("/postes/{posteId}")
    public ResponseEntity<?> postuler(Authentication authentication, @PathVariable String posteId) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(
                    candidatureService.postuler(authentication.getName(), posteId));
        } catch (IllegalArgumentException exception) {
            if ("Poste introuvable.".equals(exception.getMessage())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", exception.getMessage()));
            }
            if ("Vous avez déjà postulé à cette offre.".equals(exception.getMessage())) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("message", exception.getMessage()));
            }
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
    }

    @GetMapping("/postes/{posteId}/statut")
    public ResponseEntity<?> statutCandidature(
            Authentication authentication,
            @PathVariable String posteId) {
        try {
            return ResponseEntity.ok(candidatureService.statutPourPoste(
                    authentication.getName(), posteId));
        } catch (IllegalArgumentException exception) {
            if ("Aucune candidature trouvée.".equals(exception.getMessage())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", exception.getMessage()));
            }
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> mesCandidatures(Authentication authentication) {
        try {
            return ResponseEntity.ok(candidatureService.mesCandidatures(authentication.getName()));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
    }

    @GetMapping("/postes/{posteId}")
    public ResponseEntity<?> candidaturesPourPoste(Authentication authentication, @PathVariable String posteId) {
        try {
            return ResponseEntity.ok(candidatureService.candidaturesPourPoste(authentication.getName(), posteId));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
    }
}
