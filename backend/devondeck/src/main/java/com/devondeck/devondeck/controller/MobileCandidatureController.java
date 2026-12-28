package com.devondeck.devondeck.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.service.CandidatureService;

@RestController
public class MobileCandidatureController {
    private final CandidatureService candidatureService;

    public MobileCandidatureController(CandidatureService candidatureService) {
        this.candidatureService = candidatureService;
    }

    @PostMapping("/postes/{posteId}/candidatures")
    public ResponseEntity<?> postuler(Authentication authentication, @PathVariable String posteId) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(candidatureService.postuler(authentication.getName(), posteId));
        } catch (IllegalArgumentException exception) {
            HttpStatus status = "Poste introuvable.".equals(exception.getMessage())
                    ? HttpStatus.NOT_FOUND
                    : exception.getMessage().contains("déjà") ? HttpStatus.CONFLICT : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(Map.of("message", exception.getMessage()));
        }
    }

    @GetMapping("/developpeurs/me/candidatures")
    public ResponseEntity<?> mesCandidatures(
            Authentication authentication,
            @PageableDefault(size = 10, sort = "dateCandidature") Pageable pageable) {
        try {
            return ResponseEntity.ok(candidatureService.mesCandidatures(authentication.getName(), pageable));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
    }
}
