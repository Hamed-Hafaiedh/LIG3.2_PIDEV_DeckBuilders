package com.devondeck.devondeck.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.config.ProfilNotFoundException;
import com.devondeck.devondeck.dto.CompetenceDto;
import com.devondeck.devondeck.dto.ProfilResponse;
import com.devondeck.devondeck.dto.ProfilUpdateRequest;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.model.TypeCompetence;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

/**
 * Service métier dédié à la gestion du compte et du profil développeur (DOD-136).
 */
@Service
public class ProfilService {

    public static final int MAX_BIOGRAPHIE_LENGTH = 600;
    public static final int MAX_LANGAGES_PRINCIPAUX = 5;

    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;
    private final CompetenceRepository competenceRepository;

    public ProfilService(
            UtilisateurRepository utilisateurRepository,
            ProfilRepository profilRepository,
            CompetenceRepository competenceRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.profilRepository = profilRepository;
        this.competenceRepository = competenceRepository;
    }

    /**
     * Récupère les informations complètes (compte + profil) du développeur connecté.
     */
    public ProfilResponse getProfil(String email) {
        Developpeur developpeur = findDeveloppeurByEmail(email);
        Profil profil = profilRepository.findByDeveloppeurId(developpeur.getId())
                .orElseThrow(() -> new ProfilNotFoundException("Profil professionnel introuvable."));
        return toProfilResponse(developpeur, profil);
    }

    /**
     * Retourne toutes les compétences disponibles dans le catalogue.
     */
    public List<CompetenceDto> getCatalogueCompetences() {
        return competenceRepository.findAll().stream()
                .map(competence -> new CompetenceDto(
                        competence.getId(),
                        competence.getNom(),
                        competence.getType()))
                .toList();
    }

    public List<CompetenceDto> getCatalogueCompetences(TypeCompetence type) {
        return (type == null ? competenceRepository.findAll() : competenceRepository.findByType(type))
                .stream()
                .map(competence -> new CompetenceDto(
                        competence.getId(), competence.getNom(), competence.getType()))
                .toList();
    }

    public ProfilResponse creerProfil(String email) {
        Developpeur developpeur = findDeveloppeurByEmail(email);
        if (profilRepository.findByDeveloppeurId(developpeur.getId()).isPresent()) {
            throw new ProfilAlreadyExistsException("Le profil professionnel existe déjà.");
        }
        Profil profil = new Profil();
        profil.setDeveloppeurId(developpeur.getId());
        return toProfilResponse(developpeur, profilRepository.save(profil));
    }

    /**
     * Met à jour le compte et le profil du développeur connecté tout en conservant
     * les champs non fournis (null) et en validant les règles métier.
     */
    public ProfilResponse gererProfil(String email, ProfilUpdateRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Les données du profil sont requises.");
        }

        Developpeur developpeur = findDeveloppeurByEmail(email);
        Profil profil = findOrCreateProfil(developpeur.getId());

        // 1. Mise à jour des informations personnelles (si fournies dans la requête)
        updateAccountFields(developpeur, request);

        // 2. Validation et mise à jour de la biographie (si fournie)
        if (request.biographie() != null) {
            if (request.biographie().length() > MAX_BIOGRAPHIE_LENGTH) {
                throw new IllegalArgumentException(
                        "La biographie ne doit pas dépasser " + MAX_BIOGRAPHIE_LENGTH + " caractères.");
            }
            profil.setBiographie(request.biographie().trim());
        }

        if (request.titreProfessionnel() != null) profil.setTitreProfessionnel(request.titreProfessionnel().trim());
        if (request.disponibilite() != null) profil.setDisponibilite(request.disponibilite().trim());
        if (request.photoUrl() != null) profil.setPhotoUrl(request.photoUrl().trim());
        if (request.cvUrl() != null) profil.setCvUrl(request.cvUrl().trim());
        if (request.experiences() != null) profil.setExperiences(request.experiences());
        if (request.formations() != null) profil.setFormations(request.formations());
        if (request.projets() != null) profil.setProjets(request.projets());
        if (request.langues() != null) profil.setLangues(request.langues());
        if (request.certifications() != null) profil.setCertifications(request.certifications());
        if (request.liens() != null) profil.setLiens(request.liens());
        if (request.preferencesEmploi() != null) profil.setPreferencesEmploi(request.preferencesEmploi());

        // 3. Validation des compétences contre le catalogue si l'une des listes est modifiée
        if (request.langagesPrincipaux() != null || request.competencesSupplementaires() != null) {
            Map<String, Competence> catalogue = loadCatalogueIndex();

            if (request.langagesPrincipaux() != null) {
                List<String> langagesValides = validateLangagesPrincipaux(
                        request.langagesPrincipaux(), catalogue);
                profil.setLangagesPrincipaux(langagesValides);
            }

            if (request.competencesSupplementaires() != null) {
                List<String> competencesValides = validateCompetencesCatalogue(
                        request.competencesSupplementaires(), catalogue);
                profil.setCompetencesSupplementaires(competencesValides);
            }
        }

        Developpeur savedDeveloppeur = utilisateurRepository.save(developpeur);
        Profil savedProfil = profilRepository.save(profil);
        return toProfilResponse(savedDeveloppeur, savedProfil);
    }

    private void updateAccountFields(Developpeur developpeur, ProfilUpdateRequest request) {
        if (request.nom() != null) {
            if (request.nom().isBlank()) {
                throw new IllegalArgumentException("Le nom ne peut pas être vide.");
            }
            developpeur.setNom(request.nom().trim());
        }

        if (request.prenom() != null) {
            if (request.prenom().isBlank()) {
                throw new IllegalArgumentException("Le prénom ne peut pas être vide.");
            }
            developpeur.setPrenom(request.prenom().trim());
        }

        if (request.adresse() != null) {
            developpeur.setAdresse(request.adresse().trim());
        }

        if (request.ville() != null) {
            developpeur.setVille(request.ville().trim());
        }
    }

    private List<String> validateLangagesPrincipaux(
            List<String> requestedLanguages,
            Map<String, Competence> catalogue) {
        List<String> cleaned = cleanList(requestedLanguages);
        if (cleaned.size() > MAX_LANGAGES_PRINCIPAUX) {
            throw new IllegalArgumentException(
                    "Vous pouvez sélectionner au maximum " + MAX_LANGAGES_PRINCIPAUX + " langages principaux.");
        }

        LinkedHashSet<String> result = new LinkedHashSet<>();
        for (String item : cleaned) {
            Competence competence = findInCatalogue(item, catalogue);
            if (competence.getType() != TypeCompetence.LANGAGE) {
                throw new IllegalArgumentException(
                        "La compétence '" + competence.getNom()
                                + "' doit appartenir à la catégorie LANGAGE pour être un langage principal.");
            }
            result.add(competence.getNom());
        }
        return new ArrayList<>(result);
    }

    private List<String> validateCompetencesCatalogue(
            List<String> requestedSkills,
            Map<String, Competence> catalogue) {
        List<String> cleaned = cleanList(requestedSkills);
        LinkedHashSet<String> result = new LinkedHashSet<>();
        for (String item : cleaned) {
            Competence competence = findInCatalogue(item, catalogue);
            result.add(competence.getNom());
        }
        return new ArrayList<>(result);
    }

    private Competence findInCatalogue(String nameOrId, Map<String, Competence> catalogue) {
        String key = nameOrId.trim().toLowerCase(Locale.ROOT);
        Competence found = catalogue.get(key);
        if (found == null) {
            throw new IllegalArgumentException(
                    "La compétence '" + nameOrId + "' n'existe pas dans le catalogue.");
        }
        return found;
    }

    private Map<String, Competence> loadCatalogueIndex() {
        Map<String, Competence> index = new LinkedHashMap<>();
        for (Competence competence : competenceRepository.findAll()) {
            if (competence.getNom() != null && !competence.getNom().isBlank()) {
                index.put(competence.getNom().trim().toLowerCase(Locale.ROOT), competence);
            }
            if (competence.getId() != null && !competence.getId().isBlank()) {
                index.put(competence.getId().trim().toLowerCase(Locale.ROOT), competence);
            }
        }
        return index;
    }

    private List<String> cleanList(List<String> values) {
        List<String> cleaned = new ArrayList<>();
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                cleaned.add(value.trim());
            }
        }
        return cleaned;
    }

    private Developpeur findDeveloppeurByEmail(String email) {
        return utilisateurRepository.findByEmail(email)
                .filter(Developpeur.class::isInstance)
                .map(Developpeur.class::cast)
                .orElseThrow(() -> new ProfilNotFoundException("Profil développeur introuvable."));
    }

    private Profil findOrCreateProfil(String developpeurId) {
        return profilRepository.findByDeveloppeurId(developpeurId).orElseGet(() -> {
            Profil created = new Profil();
            created.setDeveloppeurId(developpeurId);
            return profilRepository.save(created);
        });
    }

    private ProfilResponse toProfilResponse(Developpeur developpeur, Profil profil) {
        return new ProfilResponse(
                profil.getId(),
                developpeur.getId(),
                developpeur.getEmail(),
                developpeur.getNom(),
                developpeur.getPrenom(),
                developpeur.getAdresse(),
                developpeur.getVille(),
                profil.getBiographie(),
                safeList(profil.getLangagesPrincipaux()),
                safeList(profil.getCompetencesSupplementaires()),
                profil.getTitreProfessionnel(),
                profil.getDisponibilite(),
                profil.getPhotoUrl(),
                profil.getCvUrl(),
                profil.getExperiences(),
                profil.getFormations(),
                profil.getProjets(),
                safeList(profil.getLangues()),
                safeList(profil.getCertifications()),
                profil.getLiens(),
                profil.getPreferencesEmploi());
    }

    private List<String> safeList(List<String> values) {
        return values == null ? List.of() : values;
    }

    public static class ProfilAlreadyExistsException extends RuntimeException {
        public ProfilAlreadyExistsException(String message) {
            super(message);
        }
    }
}
