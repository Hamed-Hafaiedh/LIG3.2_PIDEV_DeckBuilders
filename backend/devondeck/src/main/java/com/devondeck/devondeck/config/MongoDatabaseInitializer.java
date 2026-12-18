package com.devondeck.devondeck.config;

import java.util.List;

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

/** Crée l'admin et quelques compétences par défaut au démarrage. */
@Component
public class MongoDatabaseInitializer {

    private static final Logger LOGGER = LoggerFactory.getLogger(MongoDatabaseInitializer.class);

    private final AdministrateurRepository administrateurRepository;
    private final CompetenceRepository competenceRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public MongoDatabaseInitializer(
            AdministrateurRepository administrateurRepository,
            CompetenceRepository competenceRepository,
            PasswordEncoder passwordEncoder,
            @Value("${devondeck.admin.email:}") String adminEmail,
            @Value("${devondeck.admin.password:}") String adminPassword) {
        this.administrateurRepository = administrateurRepository;
        this.competenceRepository = competenceRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initialize() {
        try {
            createAdminIfNeeded();
            createDefaultSkillsIfNeeded();
        } catch (DataAccessException exception) {
            LOGGER.warn("MongoDB n'est pas disponible : initialisation reportée.");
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
        if (competenceRepository.count() > 0) {
            return;
        }

        List<Competence> skills = List.of(
                skill("Java", TypeCompetence.LANGAGE),
                skill("Python", TypeCompetence.LANGAGE),
                skill("JavaScript", TypeCompetence.LANGAGE),
                skill("TypeScript", TypeCompetence.LANGAGE),
                skill("Spring Boot", TypeCompetence.FRAMEWORK),
                skill("React", TypeCompetence.BIBLIOTHEQUE),
                skill("Tailwind CSS", TypeCompetence.BIBLIOTHEQUE),
                skill("JUnit", TypeCompetence.BIBLIOTHEQUE));
        competenceRepository.saveAll(skills);
        LOGGER.info("Catalogue initial de {} compétences créé.", skills.size());
    }

    private Competence skill(String name, TypeCompetence type) {
        Competence competence = new Competence();
        competence.setNom(name);
        competence.setType(type);
        return competence;
    }
}
