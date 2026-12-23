package com.devondeck.devondeck.service;

import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.devondeck.devondeck.config.ProfilNotFoundException;
import com.devondeck.devondeck.dto.CompteUpdateRequest;
import com.devondeck.devondeck.dto.ProfilProfessionnelDTO;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Service
public class DeveloperService {

    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;
    private final AdministrateurRepository administrateurRepository;
    private final PasswordEncoder passwordEncoder;

    public DeveloperService(
            UtilisateurRepository utilisateurRepository,
            ProfilRepository profilRepository,
            AdministrateurRepository administrateurRepository,
            PasswordEncoder passwordEncoder) {
        this.utilisateurRepository = utilisateurRepository;
        this.profilRepository = profilRepository;
        this.administrateurRepository = administrateurRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public ProfileResponse getProfile(String email) {
        Developpeur developer = findDeveloper(email);
        if (developer == null) {
            return null;
        }

        Profil profile = findOrCreateProfile(developer.getId());
        return toResponse(profile);
    }

    public ProfilProfessionnelDTO getProfilProfessionnel(String email) {
        Developpeur developer = findDeveloper(email);
        if (developer == null) {
            return null;
        }

        Profil profile = findOrCreateProfile(developer.getId());
        return new ProfilProfessionnelDTO(
                profile.getBiographie(),
                safeList(profile.getLangagesPrincipaux()),
                safeList(profile.getCompetencesSupplementaires()));
    }

    public ProfileResponse updateProfile(
            String email,
            String bio,
            List<String> languages,
            List<String> skills) {
        Developpeur developer = findDeveloper(email);
        if (developer == null) {
            return null;
        }

        Profil profile = findOrCreateProfile(developer.getId());
        profile.setBiographie(bio);
        profile.setLangagesPrincipaux(safeList(languages));
        profile.setCompetencesSupplementaires(safeList(skills));
        return toResponse(profilRepository.save(profile));
    }

    /**
     * Modifie les informations du compte développeur connecté (DOD-54 / DOD-124 / DOD-125).
     * L'adresse e-mail reste unique et le mot de passe est chiffré avant d'être enregistré.
     */
    public CompteResponse modifierCompte(String emailActuel, CompteUpdateRequest request) {
        Developpeur developpeur = findDeveloper(emailActuel);
        if (developpeur == null) {
            throw new ProfilNotFoundException("Profil développeur introuvable.");
        }

        String nouvelEmail = request.email().trim().toLowerCase(Locale.ROOT);
        String emailEnregistre = developpeur.getEmail() == null
                ? ""
                : developpeur.getEmail().trim().toLowerCase(Locale.ROOT);

        boolean emailModifie = !nouvelEmail.equals(emailEnregistre);
        if (emailModifie && (utilisateurRepository.existsByEmail(nouvelEmail)
                || administrateurRepository.findByEmail(nouvelEmail).isPresent())) {
            throw new IllegalArgumentException("Cette adresse e-mail est déjà utilisée.");
        }

        developpeur.setNom(request.nom().trim());
        developpeur.setPrenom(request.prenom().trim());
        developpeur.setEmail(nouvelEmail);
        developpeur.setAdresse(request.adresse().trim());
        developpeur.setVille(request.ville().trim());

        // Le mot de passe n'est modifié que si l'utilisateur en saisit un nouveau.
        if (request.motDePasse() != null && !request.motDePasse().isBlank()) {
            developpeur.setMotDePasse(passwordEncoder.encode(request.motDePasse()));
        }

        Developpeur saved = utilisateurRepository.save(developpeur);
        return new CompteResponse(
                saved.getId(),
                saved.getEmail(),
                "developer",
                saved.getNom(),
                saved.getPrenom(),
                saved.getAdresse(),
                saved.getVille());
    }

    private Developpeur findDeveloper(String email) {
        return utilisateurRepository.findByEmail(email)
                .filter(Developpeur.class::isInstance)
                .map(Developpeur.class::cast)
                .orElse(null);
    }

    private Profil findOrCreateProfile(String developerId) {
        return profilRepository.findByDeveloppeurId(developerId).orElseGet(() -> {
            Profil created = new Profil();
            created.setDeveloppeurId(developerId);
            return profilRepository.save(created);
        });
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

    public record ProfileResponse(String bio, List<String> languages, List<String> skills) {
    }

    public record CompteResponse(
            String id,
            String email,
            String role,
            String nom,
            String prenom,
            String adresse,
            String ville) {
    }
}
