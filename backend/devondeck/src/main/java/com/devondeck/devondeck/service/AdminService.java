package com.devondeck.devondeck.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Service
public class AdminService {

    private final UtilisateurRepository utilisateurRepository;
    private final CompetenceRepository competenceRepository;

    public AdminService(
            UtilisateurRepository utilisateurRepository,
            CompetenceRepository competenceRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.competenceRepository = competenceRepository;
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

    public record UserView(String id, String name, String email, String role, boolean active) {
    }

    public record SkillView(String id, String name) {
    }
}