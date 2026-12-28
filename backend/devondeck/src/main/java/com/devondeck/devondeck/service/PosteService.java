package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import com.devondeck.devondeck.dto.PosteDetailDTO;
import com.devondeck.devondeck.dto.PosteResumeDTO;
import com.devondeck.devondeck.dto.SkillGapDTO;
import com.devondeck.devondeck.dto.MatchingDTO;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.ExigenceCompetence;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.StatutExigence;
import com.devondeck.devondeck.model.StatutOffre;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import org.springframework.beans.factory.annotation.Autowired;

@Service
public class PosteService {

    private final MongoTemplate mongoTemplate;
    private final PosteRepository posteRepository;
    private final CompetenceRepository competenceRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;

    public PosteService(
            MongoTemplate mongoTemplate,
            PosteRepository posteRepository,
            CompetenceRepository competenceRepository,
            UtilisateurRepository utilisateurRepository) {
        this(mongoTemplate, posteRepository, competenceRepository, utilisateurRepository, null);
    }

    @Autowired
    public PosteService(
            MongoTemplate mongoTemplate,
            PosteRepository posteRepository,
            CompetenceRepository competenceRepository,
            UtilisateurRepository utilisateurRepository,
            ProfilRepository profilRepository) {
        this.mongoTemplate = mongoTemplate;
        this.posteRepository = posteRepository;
        this.competenceRepository = competenceRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.profilRepository = profilRepository;
    }

    // Consultation publique des postes par les développeurs.
    public Page<PosteResumeDTO> search(String titre, String competence, String typeContrat, String localisation, Boolean teletravail, Pageable pageable) {
        Criteria criteria = new Criteria();
        List<Criteria> criteres = new ArrayList<>();

        if (titre != null && !titre.isBlank()) {
            criteres.add(Criteria.where("titre").regex(Pattern.quote(titre.trim()), "i"));
        }

        if (competence != null && !competence.isBlank()) {
            Query skillQuery = Query.query(
                    Criteria.where("nom").regex(Pattern.quote(competence.trim()), "i"));
            List<String> skillIds = mongoTemplate.find(skillQuery, Competence.class).stream()
                    .map(Competence::getId)
                    .filter(id -> id != null)
                    .toList();
            if (skillIds.isEmpty()) {
                return Page.empty(pageable);
            }
            criteres.add(Criteria.where("exigences.competenceId").in(skillIds));
        }
        if (typeContrat != null && !typeContrat.isBlank()) {
            criteres.add(Criteria.where("typeContrat").is(typeContrat.trim()));
        }
        if (localisation != null && !localisation.isBlank()) {
            criteres.add(Criteria.where("localisation").regex(Pattern.quote(localisation.trim()), "i"));
        }
        if (teletravail != null) {
            criteres.add(Criteria.where("teletravail").is(teletravail));
        }

        if (!criteres.isEmpty()) {
            criteria = new Criteria().andOperator(criteres.toArray(new Criteria[0]));
        }

        Query query = Query.query(criteria).with(pageable);
        List<PosteResumeDTO> result = mongoTemplate.find(query, Poste.class).stream()
                .map(this::toResume)
                .toList();
        long total = mongoTemplate.count(Query.query(criteria), Poste.class);
        return new PageImpl<>(result, pageable, total);
    }

    public Page<PosteResumeDTO> search(String titre, String competence, Pageable pageable) {
        return search(titre, competence, null, null, null, pageable);
    }

    private PosteResumeDTO toResume(Poste poste) {
        List<String> skillIds = poste.getExigences() == null
                ? List.of()
                : poste.getExigences().stream()
                        .map(ExigenceCompetence::getCompetenceId)
                        .filter(id -> id != null)
                        .toList();

        List<String> skills = skillIds.isEmpty()
                ? List.of()
                : mongoTemplate.find(Query.query(Criteria.where("id").in(skillIds)), Competence.class)
                        .stream()
                        .map(Competence::getNom)
                        .filter(name -> name != null)
                        .toList();

        Organisation organisation = poste.getOrganisationId() == null ? null :
                utilisateurRepository.findById(poste.getOrganisationId()).filter(Organisation.class::isInstance)
                        .map(Organisation.class::cast).orElse(null);
        return new PosteResumeDTO(
                poste.getId(), poste.getTitre(), poste.getDescription(), poste.getDatePublication(), skills,
                poste.getOrganisationId(),
                organisation == null ? null : organisation.getNomOrganisation(),
                organisation == null ? null : organisation.getLogoUrl(),
                poste.getTypeContrat(), poste.getLocalisation(), poste.isTeletravail());
    }

    public Optional<PosteDetailDTO> getDetail(String id) {
        return posteRepository.findById(id).map(this::toDetail);
    }

    public SkillGapDTO getSkillGap(String email, String posteId) {
        if (profilRepository == null) {
            throw new IllegalStateException("Le service de profil est indisponible.");
        }

        Utilisateur utilisateur = utilisateurRepository.findByEmail(email).orElse(null);
        if (!(utilisateur instanceof Developpeur developpeur)) {
            throw new IllegalArgumentException("Seul un développeur peut consulter son Skill Gap.");
        }

        Poste poste = posteRepository.findById(posteId)
                .orElseThrow(() -> new IllegalArgumentException("Poste introuvable."));
        Profil profil = profilRepository.findByDeveloppeurId(developpeur.getId()).orElse(null);

        Set<String> developerSkills = new HashSet<>();
        if (profil != null) {
            if (profil.getLangagesPrincipaux() != null) {
                profil.getLangagesPrincipaux().forEach(skill -> developerSkills.add(normalizeSkill(skill)));
            }
            if (profil.getCompetencesSupplementaires() != null) {
                profil.getCompetencesSupplementaires().forEach(skill -> developerSkills.add(normalizeSkill(skill)));
            }
        }

        List<SkillGapDTO.SkillGapItemDTO> matched = new ArrayList<>();
        List<SkillGapDTO.SkillGapItemDTO> missing = new ArrayList<>();
        List<ExigenceCompetence> requirements = poste.getExigences() == null
                ? List.of()
                : poste.getExigences();

        int totalWeight = 0;
        int matchedWeight = 0;
        for (ExigenceCompetence requirement : requirements) {
            Competence competence = competenceRepository.findById(requirement.getCompetenceId()).orElse(null);
            String name = competence == null ? null : competence.getNom();
            int weight = requirement.getPoids() == null ? 1 : requirement.getPoids();
            totalWeight += weight;

            SkillGapDTO.SkillGapItemDTO item = new SkillGapDTO.SkillGapItemDTO(
                    requirement.getCompetenceId(),
                    name,
                    requirement.getStatut() == null ? null : requirement.getStatut().name(),
                    requirement.getPoids());

            if (name != null && developerSkills.contains(normalizeSkill(name))) {
                matched.add(item);
                matchedWeight += weight;
            } else {
                missing.add(item);
            }
        }

        int percentage = totalWeight == 0 ? 100 : Math.round(matchedWeight * 100f / totalWeight);
        return new SkillGapDTO(
                posteId,
                requirements.size(),
                matched.size(),
                percentage,
                matched,
                missing);
    }

    public MatchingDTO getMatching(String email, String posteId) {
        if (profilRepository == null) {
            throw new IllegalArgumentException("Le service de profil est indisponible.");
        }
        Utilisateur utilisateur = utilisateurRepository.findByEmail(email).orElse(null);
        if (!(utilisateur instanceof Developpeur developpeur)) {
            throw new IllegalArgumentException("Seul un développeur peut consulter le matching.");
        }
        Poste poste = posteRepository.findById(posteId)
                .orElseThrow(() -> new IllegalArgumentException("Poste introuvable."));
        Profil profil = profilRepository.findByDeveloppeurId(developpeur.getId()).orElse(null);
        if (profil == null || (safeSkills(profil.getLangagesPrincipaux()).isEmpty()
                && safeSkills(profil.getCompetencesSupplementaires()).isEmpty())) {
            throw new IllegalArgumentException("Profil incomplet : ajoutez au moins une compétence.");
        }

        Set<String> skills = new HashSet<>();
        safeSkills(profil.getLangagesPrincipaux()).forEach(skill -> skills.add(normalizeSkill(skill)));
        safeSkills(profil.getCompetencesSupplementaires()).forEach(skill -> skills.add(normalizeSkill(skill)));
        List<MatchingDTO.DetailCompetence> details = new ArrayList<>();
        int total = 0;
        int matched = 0;
        for (ExigenceCompetence requirement : poste.getExigences() == null ? List.<ExigenceCompetence>of() : poste.getExigences()) {
            Competence competence = competenceRepository.findById(requirement.getCompetenceId()).orElse(null);
            String name = competence == null ? requirement.getCompetenceId() : competence.getNom();
            int weight = requirement.getPoids() == null ? (requirement.getStatut() == StatutExigence.OBLIGATOIRE ? 2 : 1) : requirement.getPoids();
            boolean hasSkill = skills.contains(normalizeSkill(name));
            total += weight;
            if (hasSkill) matched += weight;
            details.add(new MatchingDTO.DetailCompetence(name, hasSkill, weight,
                    requirement.getStatut() == null ? "" : requirement.getStatut().name()));
        }
        int percentage = total == 0 ? 100 : Math.round(matched * 100f / total);
        return new MatchingDTO(percentage, LocalDateTime.now(), details);
    }

    private List<String> safeSkills(List<String> skills) {
        return skills == null ? List.of() : skills;
    }

    private String normalizeSkill(String skill) {
        return skill == null ? "" : skill.trim().toLowerCase(java.util.Locale.ROOT);
    }

    private PosteDetailDTO toDetail(Poste poste) {
        List<PosteDetailDTO.ExigenceDTO> exigences = poste.getExigences() == null
                ? List.of()
                : poste.getExigences().stream().map(exigence -> {
                    Competence competence = mongoTemplate.findById(
                            exigence.getCompetenceId(), Competence.class);
                    return new PosteDetailDTO.ExigenceDTO(
                            exigence.getCompetenceId(),
                            competence == null ? null : competence.getNom(),
                            exigence.getStatut(),
                            exigence.getPoids());
                }).toList();

        Organisation organisation = poste.getOrganisationId() == null ? null :
                utilisateurRepository.findById(poste.getOrganisationId()).filter(Organisation.class::isInstance)
                        .map(Organisation.class::cast).orElse(null);
        return new PosteDetailDTO(
                poste.getId(), poste.getTitre(), poste.getDescription(), poste.getDatePublication(),
                poste.getOrganisationId(), organisation == null ? null : organisation.getNomOrganisation(),
                organisation == null ? null : organisation.getLogoUrl(), poste.getTypeContrat(),
                poste.getLocalisation(), poste.isTeletravail(), exigences);
    }

    // Gestion des postes par une organisation.
    public List<SkillView> getSkills() {
        return competenceRepository.findAll().stream()
                .map(competence -> new SkillView(competence.getId(), competence.getNom()))
                .toList();
    }

    public List<Poste> getPostes(String email) {
        Organisation organisation = getOrganisation(email);
        return posteRepository.findByOrganisationIdOrderByDatePublicationDesc(organisation.getId());
    }

    public Page<Poste> getPostes(String email, Pageable pageable) {
        Organisation organisation = getOrganisation(email);
        return posteRepository.findByOrganisationId(organisation.getId(), pageable);
    }

    // Récupère un poste par son id et vérifie qu'il appartient bien à l'organisation connectée.
    private Poste getOwnedPoste(String email, String posteId) {
        Organisation organisation = getOrganisation(email);
        Poste poste = posteRepository.findById(posteId)
                .orElseThrow(() -> new IllegalArgumentException("Poste introuvable."));
        if (!organisation.getId().equals(poste.getOrganisationId())) {
            throw new PosteAccessDeniedException();
        }
        return poste;
    }

    // Consulte le détail d'un poste appartenant à l'organisation connectée.
    public Poste getPoste(String email, String posteId) {
        return getOwnedPoste(email, posteId);
    }

    // Crée un nouveau poste pour l'organisation connectée.
    public Poste createPoste(String email, String titre, String description, String typeContrat, String localisation, boolean teletravail, List<ExigenceRequest> exigences) {
        Organisation organisation = getOrganisation(email);
        Poste poste = new Poste();
        poste.setOrganisationId(organisation.getId());
        poste.setDatePublication(LocalDateTime.now());
        poste.setStatutOffre(StatutOffre.OUVERTE);
        updateFields(poste, titre, description, typeContrat, localisation, teletravail, exigences);
        return posteRepository.save(poste);
    }

    public Poste createPoste(String email, String titre, String description, List<ExigenceRequest> exigences) {
        return createPoste(email, titre, description, null, null, false, exigences);
    }

    // US-W26 : Modifie le titre, la description et les compétences d'un poste existant.
    public Poste updatePoste(
            String email, String posteId, String titre, String description, String typeContrat, String localisation, boolean teletravail, List<ExigenceRequest> exigences) {
        Poste poste = getOwnedPoste(email, posteId);
        updateFields(poste, titre, description, typeContrat, localisation, teletravail, exigences);
        return posteRepository.save(poste);
    }

    public Poste updatePoste(
            String email, String posteId, String titre, String description, List<ExigenceRequest> exigences) {
        return updatePoste(email, posteId, titre, description, null, null, false, exigences);
    }

    // US-W27 : Supprime un poste appartenant à l'organisation connectée.
    public boolean deletePoste(String email, String posteId) {
        Organisation organisation = getOrganisation(email);
        Poste poste = posteRepository.findById(posteId).orElse(null);
        if (poste == null) {
            return false;
        }
        if (!organisation.getId().equals(poste.getOrganisationId())) {
            throw new PosteAccessDeniedException();
        }
        posteRepository.delete(poste);
        return true;
    }

    private void updateFields(Poste poste, String titre, String description, String typeContrat, String localisation, boolean teletravail, List<ExigenceRequest> exigences) {
        if (titre == null || titre.isBlank()) {
            throw new IllegalArgumentException("Le titre du poste est obligatoire.");
        }
        if (poste.getStatutOffre() == null) {
            poste.setStatutOffre(StatutOffre.OUVERTE);
        }
        poste.setTitre(titre.trim());
        poste.setDescription(description == null ? "" : description.trim());
        poste.setTypeContrat(typeContrat == null ? null : typeContrat.trim());
        poste.setLocalisation(localisation == null ? null : localisation.trim());
        poste.setTeletravail(teletravail);
        poste.setExigences(normalizeExigences(exigences));
    }

    private List<ExigenceCompetence> normalizeExigences(List<ExigenceRequest> exigences) {
        if (exigences == null) {
            return List.of();
        }

        Set<String> ids = new HashSet<>();
        return exigences.stream().map(request -> {
            if (request == null || request.competenceId() == null || request.competenceId().isBlank()) {
                throw new IllegalArgumentException("Chaque exigence doit être liée à une compétence.");
            }
            if (request.statut() == null) {
                throw new IllegalArgumentException("Le statut de chaque compétence est obligatoire.");
            }

            String id = request.competenceId().trim();
            if (!ids.add(id)) {
                throw new IllegalArgumentException("Une compétence ne peut apparaître qu'une seule fois dans un poste.");
            }
            if (!competenceRepository.existsById(id)) {
                throw new IllegalArgumentException("La compétence sélectionnée est introuvable.");
            }

            ExigenceCompetence exigence = new ExigenceCompetence();
            exigence.setCompetenceId(id);
            exigence.setStatut(request.statut());
            exigence.setPoids(request.statut() == StatutExigence.OBLIGATOIRE ? 2 : 1);
            return exigence;
        }).toList();
    }

    private Organisation getOrganisation(String email) {
        Utilisateur utilisateur = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Organisation introuvable."));
        if (!(utilisateur instanceof Organisation organisation)) {
            throw new IllegalArgumentException("Seule une organisation peut gérer ses postes.");
        }
        return organisation;
    }

    public record ExigenceRequest(String competenceId, StatutExigence statut) {
    }

    public record SkillView(String id, String name) {
    }

    public static class PosteAccessDeniedException extends RuntimeException {
        public PosteAccessDeniedException() {
            super("Ce poste n'appartient pas à l'organisation connectée.");
        }
    }
}
