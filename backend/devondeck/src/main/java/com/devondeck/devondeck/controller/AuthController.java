package com.devondeck.devondeck.controller;

import java.util.Map;

import com.fasterxml.jackson.annotation.JsonAlias;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.service.AuthService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request,
            @RequestHeader(value = "X-Client", required = false) String client) {
        AuthService.LoginResponse response;
        try {
            response = authService.login(request.email(), request.password());
        } catch (AuthService.CompteSuspenduException exception) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "message", exception.getMessage()));
        }
        if (response == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "message", "Identifiants incorrects."));
        }
        if ("mobile".equalsIgnoreCase(client)
                && "organization".equalsIgnoreCase(response.user().role())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "message", "Application réservée aux développeurs."));
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping({"/register/developer", "/inscription/developpeur"})
    public ResponseEntity<?> registerDeveloper(@Valid @RequestBody DeveloperRegisterRequest request) {
        AuthService.UserResponse user = authService.registerDeveloper(
                request.nom(), request.prenom(), request.email(), request.adresse(), request.ville(), request.password());
        if (user == null) {
            return emailAlreadyUsedResponse();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Compte développeur créé avec succès.",
                "user", user));
    }

    @PostMapping("/register/organization")
    public ResponseEntity<?> registerOrganization(@Valid @RequestBody OrganizationRegisterRequest request) {
        AuthService.UserResponse user = authService.registerOrganization(
                request.nom(), request.contact(), request.email(), request.adresse(), request.ville(), request.password());
        if (user == null) {
            return emailAlreadyUsedResponse();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Compte organisation créé avec succès.",
                "user", user));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {
        AuthService.UserResponse user = authService.getCurrentUser(authentication.getName());
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "message", "Compte introuvable ou suspendu."));
        }
        return ResponseEntity.ok(user);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody EmailRequest request) {
        return ResponseEntity.ok(Map.of("message", authService.forgotPassword()));
    }

    private ResponseEntity<Map<String, String>> emailAlreadyUsedResponse() {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                "message", "Cette adresse e-mail est déjà utilisée."));
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank
            @JsonAlias("motDePasse")
            String password) {
    }

    public record EmailRequest(@NotBlank @Email String email) {
    }

    public record DeveloperRegisterRequest(
            @NotBlank String nom,
            @NotBlank String prenom,
            @NotBlank @Email String email,
            @NotBlank String adresse,
            @NotBlank String ville,
            @NotBlank @Size(min = 6)
            @JsonAlias({"password", "motDePasse"})
            String password) {
    }

    public record OrganizationRegisterRequest(
            @NotBlank String nom,
            @NotBlank String contact,
            @NotBlank String adresse,
            @NotBlank String ville,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password) {
    }
}
