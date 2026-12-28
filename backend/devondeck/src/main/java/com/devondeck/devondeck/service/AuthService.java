package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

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

@Service
public class AuthService {

    private final AdministrateurRepository administrateurRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthService(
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

    public LoginResponse login(String email, String password) {
        String normalizedEmail = normalizeEmail(email);

        Administrateur admin = administrateurRepository.findByEmail(normalizedEmail).orElse(null);
        if (admin != null) {
            if (admin.getStatut() != StatutCompte.ACTIF) {
                throw new CompteSuspenduException();
            }
            if (!isValidPassword(admin.getMotDePasse(), password)) {
                return null;
            }
            return createLoginResponse(toUserResponse(admin));
        }

        Utilisateur utilisateur = utilisateurRepository.findByEmail(normalizedEmail).orElse(null);
        if (utilisateur == null) {
            return null;
        }
        if (utilisateur.getStatut() != StatutCompte.ACTIF) {
            throw new CompteSuspenduException();
        }
        if (!isValidPassword(utilisateur.getMotDePasse(), password)) {
            return null;
        }

        return createLoginResponse(toUserResponse(utilisateur));
    }

    public UserResponse registerDeveloper(
            String nom,
            String prenom,
            String email,
            String adresse,
            String ville,
            String password) {
        String normalizedEmail = normalizeEmail(email);
        if (emailAlreadyUsed(normalizedEmail)) {
            return null;
        }

        Developpeur developer = new Developpeur();
        developer.setNom(nom.trim());
        developer.setPrenom(prenom.trim());
        fillCommonFields(developer, normalizedEmail, adresse, ville, password);
        Developpeur saved = utilisateurRepository.save(developer);

        return toUserResponse(saved);
    }

    public UserResponse registerOrganization(
            String nom,
            String contact,
            String email,
            String adresse,
            String ville,
            String password) {
        String normalizedEmail = normalizeEmail(email);
        if (emailAlreadyUsed(normalizedEmail)) {
            return null;
        }

        Organisation organization = new Organisation();
        organization.setNomOrganisation(nom.trim());
        organization.setContact(contact.trim());
        fillCommonFields(organization, normalizedEmail, adresse, ville, password);
        Organisation saved = utilisateurRepository.save(organization);

        return toUserResponse(saved);
    }

    public UserResponse getCurrentUser(String email) {
        Administrateur admin = administrateurRepository.findByEmail(email).orElse(null);
        if (admin != null && admin.getStatut() == StatutCompte.ACTIF) {
            return toUserResponse(admin);
        }

        Utilisateur utilisateur = utilisateurRepository.findByEmail(email).orElse(null);
        if (utilisateur != null && utilisateur.getStatut() == StatutCompte.ACTIF) {
            return toUserResponse(utilisateur);
        }
        return null;
    }

    public String forgotPassword() {
        return "Si ce compte existe, un lien de réinitialisation sera envoyé.";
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

    private boolean isValidPassword(String encodedPassword, String rawPassword) {
        return encodedPassword != null && passwordEncoder.matches(rawPassword, encodedPassword);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private List<String> safeList(List<String> values) {
        return values == null ? List.of() : values;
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

    public static class CompteSuspenduException extends RuntimeException {
        public CompteSuspenduException() {
            super("Ce compte est suspendu.");
        }
    }
}
