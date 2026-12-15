package com.devondeck.devondeck.controller;

import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final UtilisateurRepository utilisateurRepository;
    private final CompetenceRepository competenceRepository;

    public AdminController(
            UtilisateurRepository utilisateurRepository,
            CompetenceRepository competenceRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.competenceRepository = competenceRepository;
    }

    @GetMapping("/users")
    public Map<String, List<UserView>> getUsers() {
        return Map.of("users", utilisateurRepository.findAll().stream().map(this::toUserView).toList());
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(
            @PathVariable String id,
            @Valid @RequestBody StatusRequest request) {
        Utilisateur user = utilisateurRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Utilisateur introuvable."));
        }

        user.setStatut(request.active() ? StatutCompte.ACTIF : StatutCompte.SUSPENDU);
        utilisateurRepository.save(user);
        return ResponseEntity.ok(toUserView(user));
    }

    @GetMapping("/skills")
    public Map<String, List<SkillView>> getSkills() {
        return Map.of("skills", competenceRepository.findAll().stream().map(this::toSkillView).toList());
    }

    @PostMapping("/skills")
    public ResponseEntity<SkillView> createSkill(@Valid @RequestBody CreateSkillRequest request) {
        Competence competence = new Competence();
        competence.setNom(request.name().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(toSkillView(competenceRepository.save(competence)));
    }

    @DeleteMapping("/skills/{id}")
    public ResponseEntity<?> deleteSkill(@PathVariable String id) {
        if (!competenceRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Compétence introuvable."));
        }
        competenceRepository.deleteById(id);
        return ResponseEntity.noContent().build();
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

    public record StatusRequest(@NotNull Boolean active) {
    }

    public record CreateSkillRequest(@NotBlank String name) {
    }

    public record UserView(String id, String name, String email, String role, boolean active) {
    }

    public record SkillView(String id, String name) {
    }
}
