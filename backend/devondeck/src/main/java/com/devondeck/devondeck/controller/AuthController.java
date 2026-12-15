package com.devondeck.devondeck.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.config.TokenService;
import com.devondeck.devondeck.model.Administrateur;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AdministrateurRepository administrateurRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthController(
            AdministrateurRepository administrateurRepository,
            UtilisateurRepository utilisateurRepository,
            ProfilRepository profilRepository,
            PasswordEncoder passwordEncoder,
            TokenService tokenService) {
        this.administrateurRepository = administrateurRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.profilRepository = profilRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String email = normalizeEmail(request.email());

        Administrateur admin = administrateurRepository.findByEmail(email).orElse(null);
        if (admin != null) {
            if (!isValidPassword(admin.getMotDePasse(), request.password())
                    || admin.getStatut() != StatutCompte.ACTIF) {
                return invalidCredentials();
            }
            return ResponseEntity.ok(createLoginResponse(toUserResponse(admin)));
        }

        Utilisateur utilisateur = utilisateurRepository.findByEmail(email).orElse(null);
        if (utilisateur == null
                || utilisateur.getStatut() != StatutCompte.ACTIF
                || !isValidPassword(utilisateur.getMotDePasse(), request.password())) {
            return invalidCredentials();
        }

        return ResponseEntity.ok(createLoginResponse(toUserResponse(utilisateur)));
    }

    @PostMapping("/register/developer")
    public ResponseEntity<?> registerDeveloper(@Valid @RequestBody DeveloperRegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (emailAlreadyUsed(email)) {
            return emailAlreadyUsedResponse();
        }

        Developpeur developer = new Developpeur();
        developer.setNom(request.nom().trim());
        developer.setPrenom(request.prenom().trim());
        fillCommonFields(developer, email, request.adresse(), request.ville(), request.password());
        Developpeur saved = utilisateurRepository.save(developer);

        Profil profile = new Profil();
        profile.setDeveloppeurId(saved.getId());
        profilRepository.save(profile);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Compte développeur créé avec succès.",
                "user", toUserResponse(saved)));
    }

    @PostMapping("/register/organization")
    public ResponseEntity<?> registerOrganization(@Valid @RequestBody OrganizationRegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (emailAlreadyUsed(email)) {
            return emailAlreadyUsedResponse();
        }

        Organisation organization = new Organisation();
        organization.setNomOrganisation(request.nom().trim());
        organization.setContact(request.contact().trim());
        fillCommonFields(organization, email, request.adresse(), request.ville(), request.password());
        Organisation saved = utilisateurRepository.save(organization);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Compte organisation créé avec succès.",
                "user", toUserResponse(saved)));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {
        String email = authentication.getName();
        Administrateur admin = administrateurRepository.findByEmail(email).orElse(null);
        if (admin != null && admin.getStatut() == StatutCompte.ACTIF) {
            return ResponseEntity.ok(toUserResponse(admin));
        }

        Utilisateur utilisateur = utilisateurRepository.findByEmail(email).orElse(null);
        if (utilisateur != null && utilisateur.getStatut() == StatutCompte.ACTIF) {
            return ResponseEntity.ok(toUserResponse(utilisateur));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                "message", "Compte introuvable ou suspendu."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody EmailRequest request) {
        // Réponse identique que le compte existe ou non pour éviter l'énumération des e-mails.
        // L'envoi réel d'e-mail pourra être branché dans un sprint suivant.
        return ResponseEntity.ok(Map.of(
                "message", "Si ce compte existe, un lien de réinitialisation sera envoyé."));
    }

    private LoginResponse createLoginResponse(UserResponse user) {
        String token = tokenService.createToken(user.id(), user.email(), user.role());
        return new LoginResponse(token, user);
    }

    private UserResponse toUserResponse(Administrateur admin) {
        return new UserResponse(
                admin.getId(), admin.getEmail(), "admin", true,
                null, null, null, null, null, null, List.of(), List.of());
    }

    private UserResponse toUserResponse(Utilisateur utilisateur) {
        if (utilisateur instanceof Developpeur developer) {
            Profil profile = profilRepository.findByDeveloppeurId(developer.getId()).orElse(null);
            return new UserResponse(
                    developer.getId(), developer.getEmail(), "developer",
                    developer.getStatut() == StatutCompte.ACTIF,
                    developer.getNom(), developer.getPrenom(), developer.getAdresse(), developer.getVille(),
                    null,
                    profile == null ? null : profile.getBiographie(),
                    profile == null ? List.of() : safeList(profile.getLangagesPrincipaux()),
                    profile == null ? List.of() : safeList(profile.getCompetencesSupplementaires()));
        }

        Organisation organization = (Organisation) utilisateur;
        return new UserResponse(
                organization.getId(), organization.getEmail(), "organization",
                organization.getStatut() == StatutCompte.ACTIF,
                organization.getNomOrganisation(), null, organization.getAdresse(), organization.getVille(),
                organization.getContact(), null, List.of(), List.of());
    }

    private void fillCommonFields(
            Utilisateur utilisateur,
            String email,
            String adresse,
            String ville,
            String password) {
        utilisateur.setEmail(email);
        utilisateur.setAdresse(adresse.trim());
        utilisateur.setVille(ville.trim());
        utilisateur.setMotDePasse(passwordEncoder.encode(password));
        utilisateur.setStatut(StatutCompte.ACTIF);
        utilisateur.setDateInscription(LocalDateTime.now());
    }

    private boolean emailAlreadyUsed(String email) {
        return administrateurRepository.findByEmail(email).isPresent()
                || utilisateurRepository.existsByEmail(email);
    }

    private ResponseEntity<Map<String, String>> emailAlreadyUsedResponse() {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                "message", "Cette adresse e-mail est déjà utilisée."));
    }

    private ResponseEntity<Map<String, String>> invalidCredentials() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                "message", "Identifiants incorrects."));
    }

    private boolean isValidPassword(String encodedPassword, String rawPassword) {
        return encodedPassword != null && passwordEncoder.matches(rawPassword, encodedPassword);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private List<String> safeList(List<String> values) {
        return values == null ? List.of() : values;
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {
    }

    public record EmailRequest(@NotBlank @Email String email) {
    }

    public record DeveloperRegisterRequest(
            @NotBlank String nom,
            @NotBlank String prenom,
            @NotBlank @Email String email,
            @NotBlank String adresse,
            @NotBlank String ville,
            @NotBlank @Size(min = 6) String password) {
    }

    public record OrganizationRegisterRequest(
            @NotBlank String nom,
            @NotBlank String contact,
            @NotBlank String adresse,
            @NotBlank String ville,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password) {
    }

    public record LoginResponse(String token, UserResponse user) {
    }

    public record UserResponse(
            String id,
            String email,
            String role,
            boolean active,
            String nom,
            String prenom,
            String adresse,
            String ville,
            String contact,
            String bio,
            List<String> languages,
            List<String> skills) {
    }
}
