package com.devondeck.devondeck.service;

import java.util.List;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.stream.Collectors;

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

    public List<DeveloperSearchView> searchBySkills(String query) {
        String normalizedQuery = normalize(query);
        return utilisateurRepository.findAll().stream()
                .filter(Developpeur.class::isInstance)
                .map(Developpeur.class::cast)
                .map(developer -> {
                    Profil profile = profilRepository.findByDeveloppeurId(developer.getId()).orElse(null);
                    List<String> skills = profile == null ? List.of()
                            : mergeSkills(profile.getLangagesPrincipaux(), profile.getCompetencesSupplementaires());
                    return new DeveloperSearchView(
                            developer.getId(), developer.getPrenom(), developer.getNom(),
                            developer.getVille(), profile == null ? null : profile.getTitreProfessionnel(),
                            profile == null ? null : profile.getDisponibilite(), skills,
                            profile == null ? null : profile.getPhotoUrl());
                })
                .filter(developer -> normalizedQuery.isEmpty()
                        || developer.competences().stream()
                                .anyMatch(skill -> normalize(skill).contains(normalizedQuery)))
                .toList();
    }

    public List<TalentView> filterDevelopers(
            String competences, String ville, String disponibilite) {
        Set<String> requestedSkills = parseSkills(competences);
        String villeFilter = normalize(ville);
        String disponibiliteFilter = normalize(disponibilite);

        return utilisateurRepository.findAll().stream()
                .filter(Developpeur.class::isInstance)
                .map(Developpeur.class::cast)
                .filter(developer -> villeFilter.isEmpty()
                        || normalize(developer.getVille()).contains(villeFilter))
                .filter(developer -> {
                    Profil profile = profilRepository.findByDeveloppeurId(developer.getId()).orElse(null);
                    return profile != null && (disponibiliteFilter.isEmpty()
                            || normalize(profile.getDisponibilite()).contains(disponibiliteFilter));
                })
                .filter(developer -> {
                    if (requestedSkills.isEmpty()) return true;
                    Profil profile = profilRepository.findByDeveloppeurId(developer.getId()).orElse(null);
                    if (profile == null) return false;
                    Set<String> developerSkills = new LinkedHashSet<>();
                    safeList(profile.getLangagesPrincipaux()).forEach(skill -> developerSkills.add(normalize(skill)));
                    safeList(profile.getCompetencesSupplementaires()).forEach(skill -> developerSkills.add(normalize(skill)));
                    return developerSkills.containsAll(requestedSkills);
                })
                .map(developer -> {
                    Profil profile = profilRepository.findByDeveloppeurId(developer.getId()).orElse(null);
                    List<String> skills = profile == null ? List.of()
                            : mergeSkills(profile.getLangagesPrincipaux(), profile.getCompetencesSupplementaires());
                    return new TalentView(
                            developer.getId(), developer.getPrenom(), developer.getNom(),
                            developer.getVille(), profile == null ? null : profile.getTitreProfessionnel(),
                            profile == null ? null : profile.getDisponibilite(), skills,
                            profile == null ? null : profile.getPhotoUrl());
                })
                .toList();
    }

    private Set<String> parseSkills(String competences) {
        if (competences == null || competences.isBlank()) return Set.of();
        return Arrays.stream(competences.split(","))
                .map(DeveloperService::normalize)
                .filter(value -> !value.isEmpty())
                .collect(java.util.stream.Collectors.toCollection(LinkedHashSet::new));
    }
    private List<String> mergeSkills(List<String> languages, List<String> skills) {
        List<String> merged = new ArrayList<>();
        for (String skill : safeList(languages)) {
            if (!merged.contains(skill)) merged.add(skill);
        }
        for (String skill : safeList(skills)) {
            if (!merged.contains(skill)) merged.add(skill);
        }
        return merged;
    }

    private static String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    public record DeveloperSearchView(
            String id,
            String prenom,
            String nom,
            String ville,
            String titreProfessionnel,
            String disponibilite,
            List<String> competences,
            String photoUrl) {
    }

    public record TalentView(
            String id,
            String prenom,
            String nom,
            String ville,
            String titreProfessionnel,
            String disponibilite,
            List<String> competences,
            String photoUrl) {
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
