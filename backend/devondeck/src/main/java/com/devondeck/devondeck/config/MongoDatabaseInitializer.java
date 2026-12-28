package com.devondeck.devondeck.config;

import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.dao.DataAccessException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.devondeck.devondeck.model.Administrateur;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.TypeCompetence;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.StatutOffre;
import com.devondeck.devondeck.repository.PosteRepository;

/** Crée l'admin et quelques compétences par défaut au démarrage. */
@Component
public class MongoDatabaseInitializer {

    private static final Logger LOGGER = LoggerFactory.getLogger(MongoDatabaseInitializer.class);

    private final AdministrateurRepository administrateurRepository;
    private final CompetenceRepository competenceRepository;
    private final PosteRepository posteRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public MongoDatabaseInitializer(
            AdministrateurRepository administrateurRepository,
            CompetenceRepository competenceRepository,
            PosteRepository posteRepository,
            PasswordEncoder passwordEncoder,
            @Value("${devondeck.admin.email:}") String adminEmail,
            @Value("${devondeck.admin.password:}") String adminPassword) {
        this.administrateurRepository = administrateurRepository;
        this.competenceRepository = competenceRepository;
        this.posteRepository = posteRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initialize() {
        try {
            createAdminIfNeeded();
            createDefaultSkillsIfNeeded();
            migrateExistingOffers();
        } catch (DataAccessException exception) {
            LOGGER.warn("MongoDB n'est pas disponible : initialisation reportée.");
        }
    }

    private void migrateExistingOffers() {
        java.util.List<Poste> offers = posteRepository.findAll();
        java.util.List<Poste> toSave = offers.stream()
                .filter(poste -> poste.getStatutOffre() == null)
                .peek(poste -> poste.setStatutOffre(StatutOffre.OUVERTE))
                .toList();
        if (!toSave.isEmpty()) {
            posteRepository.saveAll(toSave);
            LOGGER.info("Migration additive: {} offres existantes marquées OUVERTE.", toSave.size());
        }
    }

    private void createAdminIfNeeded() {
        if (adminEmail.isBlank() || adminPassword.isBlank()
                || administrateurRepository.findByEmail(adminEmail).isPresent()) {
            return;
        }

        Administrateur admin = new Administrateur();
        admin.setEmail(adminEmail);
        admin.setMotDePasse(passwordEncoder.encode(adminPassword));
        admin.setStatut(StatutCompte.ACTIF);
        administrateurRepository.save(admin);
        LOGGER.info("Compte administrateur créé pour {}.", adminEmail);
    }

    private void createDefaultSkillsIfNeeded() {
        Map<String, TypeCompetence> knownTypes = Map.ofEntries(
                Map.entry("java", TypeCompetence.LANGAGE),
                Map.entry("python", TypeCompetence.LANGAGE),
                Map.entry("javascript", TypeCompetence.LANGAGE),
                Map.entry("js", TypeCompetence.LANGAGE),
                Map.entry("typescript", TypeCompetence.LANGAGE),
                Map.entry("go", TypeCompetence.LANGAGE),
                Map.entry("c#", TypeCompetence.LANGAGE),
                Map.entry("react", TypeCompetence.BIBLIOTHEQUE),
                Map.entry("html", TypeCompetence.BIBLIOTHEQUE),
                Map.entry("css", TypeCompetence.BIBLIOTHEQUE),
                Map.entry("spring boot", TypeCompetence.FRAMEWORK),
                Map.entry("tailwind css", TypeCompetence.BIBLIOTHEQUE),
                Map.entry("junit", TypeCompetence.BIBLIOTHEQUE));

        List<Competence> existing = competenceRepository.findAll();
        List<Competence> skillsToUpdate = existing.stream()
                .filter(skill -> skill.getType() == null && skill.getNom() != null)
                .filter(skill -> knownTypes.containsKey(skill.getNom().trim().toLowerCase(Locale.ROOT)))
                .peek(skill -> skill.setType(knownTypes.get(skill.getNom().trim().toLowerCase(Locale.ROOT))))
                .toList();
        if (!skillsToUpdate.isEmpty()) {
            competenceRepository.saveAll(skillsToUpdate);
        }

        List<Competence> defaultSkills = List.of(
                skill("Java", TypeCompetence.LANGAGE),
                skill("Python", TypeCompetence.LANGAGE),
                skill("JavaScript", TypeCompetence.LANGAGE),
                skill("TypeScript", TypeCompetence.LANGAGE),
                skill("Spring Boot", TypeCompetence.FRAMEWORK),
                skill("React", TypeCompetence.BIBLIOTHEQUE),
                skill("Tailwind CSS", TypeCompetence.BIBLIOTHEQUE),
                skill("JUnit", TypeCompetence.BIBLIOTHEQUE));
        List<Competence> missingSkills = defaultSkills.stream()
                .filter(defaultSkill -> existing.stream()
                        .noneMatch(skill -> normalizeSkillName(skill.getNom())
                                .equals(normalizeSkillName(defaultSkill.getNom()))))
                .toList();
        if (!missingSkills.isEmpty()) {
            competenceRepository.saveAll(missingSkills);
            LOGGER.info("Ajout de {} compétences par défaut au catalogue.", missingSkills.size());
        }
    }

    private String normalizeSkillName(String name) {
        if (name == null) {
            return "";
        }
        String normalized = name.trim().toLowerCase(Locale.ROOT);
        return "js".equals(normalized) ? "javascript" : normalized;
    }

    private Competence skill(String name, TypeCompetence type) {
        Competence competence = new Competence();
        competence.setNom(name);
        competence.setType(type);
        return competence;
    }
}
