package com.devondeck.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.dto.ProfilProfessionnelDTO;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Service
public class DeveloperService {

    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;

    public DeveloperService(
            UtilisateurRepository utilisateurRepository,
            ProfilRepository profilRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.profilRepository = profilRepository;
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
}
