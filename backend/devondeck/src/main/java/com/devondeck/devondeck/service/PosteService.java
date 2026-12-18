package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.devondeck.devondeck.model.ExigenceCompetence;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.StatutExigence;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Service
public class PosteService {

    private final PosteRepository posteRepository;
    private final CompetenceRepository competenceRepository;
    private final UtilisateurRepository utilisateurRepository;

    public PosteService(
            PosteRepository posteRepository,
            CompetenceRepository competenceRepository,
            UtilisateurRepository utilisateurRepository) {
        this.posteRepository = posteRepository;
        this.competenceRepository = competenceRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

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

    public Poste getPoste(String email, String posteId) {
        Organisation organisation = getOrganisation(email);
        Poste poste = posteRepository.findById(posteId)
                .orElseThrow(() -> new IllegalArgumentException("Poste introuvable."));
        if (!organisation.getId().equals(poste.getOrganisationId())) {
            throw new PosteAccessDeniedException();
        }
        return poste;
    }

    public Poste createPoste(String email, String titre, String description, List<ExigenceRequest> exigences) {
        Organisation organisation = getOrganisation(email);
        Poste poste = new Poste();
        poste.setOrganisationId(organisation.getId());
        poste.setDatePublication(LocalDateTime.now());
        applyFields(poste, titre, description, exigences);
        return posteRepository.save(poste);
    }

    public Poste updatePoste(
            String email,
            String posteId,
            String titre,
            String description,
            List<ExigenceRequest> exigences) {
        Organisation organisation = getOrganisation(email);
        Poste poste = posteRepository.findById(posteId)
                .filter(item -> organisation.getId().equals(item.getOrganisationId()))
                .orElseThrow(() -> new IllegalArgumentException("Poste introuvable."));
        applyFields(poste, titre, description, exigences);
        return posteRepository.save(poste);
    }

    public boolean deletePoste(String email, String posteId) {
        Organisation organisation = getOrganisation(email);
        Poste poste = posteRepository.findById(posteId)
                .filter(item -> organisation.getId().equals(item.getOrganisationId()))
                .orElse(null);
        if (poste == null) {
            return false;
        }
        posteRepository.delete(poste);
        return true;
    }

    private void applyFields(Poste poste, String titre, String description, List<ExigenceRequest> exigences) {
        if (titre == null || titre.isBlank()) {
            throw new IllegalArgumentException("Le titre du poste est obligatoire.");
        }

        poste.setTitre(titre.trim());
        poste.setDescription(description == null ? "" : description.trim());
        poste.setExigences(normalizeExigences(exigences));
    }

    private List<ExigenceCompetence> normalizeExigences(List<ExigenceRequest> exigences) {
        if (exigences == null) {
            return List.of();
        }

        Set<String> competenceIds = new HashSet<>();
        return exigences.stream().map(request -> {
            if (request == null || request.competenceId() == null || request.competenceId().isBlank()) {
                throw new IllegalArgumentException("Chaque exigence doit être liée à une compétence.");
            }
            if (request.statut() == null) {
                throw new IllegalArgumentException("Le statut de chaque compétence est obligatoire.");
            }

            String competenceId = request.competenceId().trim();
            if (!competenceIds.add(competenceId)) {
                throw new IllegalArgumentException("Une compétence ne peut apparaître qu'une seule fois dans un poste.");
            }
            if (!competenceRepository.existsById(competenceId)) {
                throw new IllegalArgumentException("La compétence sélectionnée est introuvable.");
            }

            ExigenceCompetence exigence = new ExigenceCompetence();
            exigence.setCompetenceId(competenceId);
            exigence.setStatut(request.statut());
            // Le poids est une règle métier : il n'est jamais accepté depuis le front.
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
