package com.devondeck.devondeck.controller;

import java.util.Map;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.service.PublicationService;

@RestController
@RequestMapping("/publications")
public class PublicationController {
    private final PublicationService publicationService;

    public PublicationController(PublicationService publicationService) {
        this.publicationService = publicationService;
    }

    @GetMapping
    public ResponseEntity<?> list(
            @PageableDefault(size = 10, sort = "datePublication", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return ResponseEntity.ok(publicationService.list(pageable));
    }

    @GetMapping("/me")
    public ResponseEntity<?> mine(Authentication authentication) {
        try {
            return ResponseEntity.ok(publicationService.mine(authentication.getName()));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception);
        }
    }

    @PostMapping
    public ResponseEntity<?> create(Authentication authentication,
            @RequestBody CreatePublicationRequest request) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(
                    publicationService.create(authentication.getName(), request.titre(), request.contenu()));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(Authentication authentication, @PathVariable String id) {
        try {
            publicationService.delete(authentication.getName(), id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException exception) {
            return badRequest(exception);
        }
    }

    private ResponseEntity<Map<String, String>> badRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
    }

    public record CreatePublicationRequest(String titre, String contenu) {
    }
}
