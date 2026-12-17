package com.devondeck.devondeck.config;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.dao.DataAccessException;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import com.devondeck.devondeck.model.Administrateur;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.TypeCompetence;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.CompetenceRepository;

/**
 * Crée les collections du sprint 1 quand MongoDB est disponible.
 * Les documents seront également créés automatiquement lors de la première sauvegarde.
 */
@Component
@ConditionalOnProperty(prefix = "devondeck.database", name = "initialize", havingValue = "true")
public class MongoDatabaseInitializer {

    private static final Logger LOGGER = LoggerFactory.getLogger(MongoDatabaseInitializer.class);

    private final MongoTemplate mongoTemplate;
    private final AdministrateurRepository administrateurRepository;
    private final CompetenceRepository competenceRepository;
    private final String adminEmail;
    private final String adminPassword;

    public MongoDatabaseInitializer(
            MongoTemplate mongoTemplate,
            AdministrateurRepository administrateurRepository,
            CompetenceRepository competenceRepository,
            @Value("${devondeck.admin.email:}") String adminEmail,
            @Value("${devondeck.admin.password:}") String adminPassword) {
        this.mongoTemplate = mongoTemplate;
        this.administrateurRepository = administrateurRepository;
        this.competenceRepository = competenceRepository;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initializeDatabase() {
        try {
            createCollectionsIfMissing();
            createUniqueIndexes();
            createAdminIfConfigured();
            seedDefaultCompetencesIfEmpty();
        } catch (DataAccessException exception) {
            // Le serveur peut être démarré avant MongoDB en environnement local.
            // La prochaine opération de persistance créera les collections automatiquement.
            LOGGER.warn("MongoDB n'est pas disponible : initialisation différée.");
        }
    }

    private void createCollectionsIfMissing() {
        List<String> collections = List.of(
                "utilisateurs",
                "administrateurs",
                "profils",
                "competences",
                "postes");

        for (String collection : collections) {
            if (!mongoTemplate.collectionExists(collection)) {
                mongoTemplate.createCollection(collection);
            }
        }
    }

    private void createAdminIfConfigured() {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            LOGGER.info("Compte administrateur initial non créé : variables DEVONDECK_ADMIN_EMAIL/PASSWORD absentes.");
            return;
        }

        if (administrateurRepository.findByEmail(adminEmail).isPresent()) {
            return;
        }

        Administrateur administrateur = new Administrateur();
        administrateur.setEmail(adminEmail);
        administrateur.setMotDePasse(new BCryptPasswordEncoder().encode(adminPassword));
        administrateur.setStatut(StatutCompte.ACTIF);
        administrateurRepository.save(administrateur);
        LOGGER.info("Compte administrateur initial créé pour {}.", adminEmail);
    }

    private void createUniqueIndexes() {
        mongoTemplate.indexOps("utilisateurs")
                .ensureIndex(new Index().on("email", Direction.ASC).unique());
        mongoTemplate.indexOps("administrateurs")
                .ensureIndex(new Index().on("email", Direction.ASC).unique());
        mongoTemplate.indexOps("profils")
                .ensureIndex(new Index().on("developpeurId", Direction.ASC).unique());
    }

    private void seedDefaultCompetencesIfEmpty() {
        if (competenceRepository.count() > 0) {
            return;
        }

        List<Competence> defaults = List.of(
                createCompetence("Java", TypeCompetence.LANGAGE),
                createCompetence("Python", TypeCompetence.LANGAGE),
                createCompetence("JavaScript", TypeCompetence.LANGAGE),
                createCompetence("TypeScript", TypeCompetence.LANGAGE),
                createCompetence("C#", TypeCompetence.LANGAGE),
                createCompetence("PHP", TypeCompetence.LANGAGE),
                createCompetence("Go", TypeCompetence.LANGAGE),
                createCompetence("Spring Boot", TypeCompetence.FRAMEWORK),
                createCompetence("Angular", TypeCompetence.FRAMEWORK),
                createCompetence("Vue.js", TypeCompetence.FRAMEWORK),
                createCompetence("Django", TypeCompetence.FRAMEWORK),
                createCompetence("React", TypeCompetence.BIBLIOTHEQUE),
                createCompetence("Tailwind CSS", TypeCompetence.BIBLIOTHEQUE),
                createCompetence("JUnit", TypeCompetence.BIBLIOTHEQUE));

        competenceRepository.saveAll(defaults);
        LOGGER.info("Catalogue initial de {} compétences créé.", defaults.size());
    }

    private Competence createCompetence(String nom, TypeCompetence type) {
        Competence competence = new Competence();
        competence.setNom(nom);
        competence.setType(type);
        return competence;
    }
}
