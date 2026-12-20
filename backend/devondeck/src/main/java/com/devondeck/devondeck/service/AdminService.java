package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Service
public class AdminService {

    private final UtilisateurRepository utilisateurRepository;
    private final CompetenceRepository competenceRepository;
    private final PosteRepository posteRepository;

    public AdminService(
            UtilisateurRepository utilisateurRepository,
            CompetenceRepository competenceRepository,
            PosteRepository posteRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.competenceRepository = competenceRepository;
        this.posteRepository = posteRepository;
    }

    public List<UserView> getUsers() {
        return utilisateurRepository.findAll().stream().map(this::toUserView).toList();
    }

    public UserView updateUserStatus(String id, boolean active) {
        Utilisateur user = utilisateurRepository.findById(id).orElse(null);
        if (user == null) {
            return null;
        }

        user.setStatut(active ? StatutCompte.ACTIF : StatutCompte.SUSPENDU);
        return toUserView(utilisateurRepository.save(user));
    }

    public boolean deleteUser(String id) {
        if (!utilisateurRepository.existsById(id)) {
            return false;
        }
        utilisateurRepository.deleteById(id);
        return true;
    }

    public List<SkillView> getSkills() {
        return competenceRepository.findAll().stream().map(this::toSkillView).toList();
    }

    public SkillView createSkill(String name) {
        Competence competence = new Competence();
        competence.setNom(name.trim());
        return toSkillView(competenceRepository.save(competence));
    }

    public boolean deleteSkill(String id) {
        if (!competenceRepository.existsById(id)) {
            return false;
        }
        competenceRepository.deleteById(id);
        return true;
    }

    public List<PostView> getPosts() {
        List<Poste> postes = posteRepository.findAllByOrderByDatePublicationDesc();
        Set<String> orgIds = postes.stream()
                .map(Poste::getOrganisationId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<String, String> orgNamesById = utilisateurRepository.findAllById(orgIds).stream()
                .collect(Collectors.toMap(
                        Utilisateur::getId,
                        user -> user instanceof Organisation org && org.getNomOrganisation() != null
                                ? org.getNomOrganisation()
                                : user.getEmail(),
                        (a, b) -> a));

        return postes.stream()
                .map(poste -> toPostView(poste, orgNamesById))
                .toList();
    }

    public boolean deletePost(String id) {
        if (!posteRepository.existsById(id)) {
            return false;
        }
        posteRepository.deleteById(id);
        return true;
    }
    private UserView toUserView(Utilisateur user) {
        String role = user instanceof Developpeur ? "developer"
                : user instanceof Organisation ? "organization" : "user";
        String name = user instanceof Developpeur developer
                ? (developer.getPrenom() + " " + developer.getNom()).trim()
                : user instanceof Organisation organization ? organization.getNomOrganisation() : user.getEmail();
        return new UserView(user.getId(), name, user.getEmail(), role, user.getStatut() == StatutCompte.ACTIF);
    }

    private SkillView toSkillView(Competence competence) {
        return new SkillView(competence.getId(), competence.getNom());
    }

    private PostView toPostView(Poste poste, Map<String, String> orgNamesById) {
        String organizationName = poste.getOrganisationId() != null
                ? orgNamesById.getOrDefault(poste.getOrganisationId(), "Organisation inconnue")
                : "Organisation inconnue";
        int requirementsCount = poste.getExigences() != null ? poste.getExigences().size() : 0;

        return new PostView(
                poste.getId(),
                poste.getTitre(),
                poste.getDescription(),
                organizationName,
                poste.getDatePublication(),
                requirementsCount);
    }

    public record UserView(String id, String name, String email, String role, boolean active) {
    }

    public record SkillView(String id, String name) {
    }

    public record PostView(
            String id,
            String title,
            String description,
            String organizationName,
            LocalDateTime publishedAt,
            int requirementsCount) {
    }
}
