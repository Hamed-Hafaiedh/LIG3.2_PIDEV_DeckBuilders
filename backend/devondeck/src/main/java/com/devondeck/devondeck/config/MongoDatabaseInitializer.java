package com.devondeck.devondeck.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.dao.DataAccessException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.devondeck.devondeck.model.Administrateur;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.repository.AdministrateurRepository;

/** Crée un compte administrateur au démarrage si les variables sont renseignées. */
@Component
public class MongoDatabaseInitializer {

    private static final Logger LOGGER = LoggerFactory.getLogger(MongoDatabaseInitializer.class);

    private final AdministrateurRepository administrateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public MongoDatabaseInitializer(
            AdministrateurRepository administrateurRepository,
            PasswordEncoder passwordEncoder,
            @Value("${devondeck.admin.email:}") String adminEmail,
            @Value("${devondeck.admin.password:}") String adminPassword) {
        this.administrateurRepository = administrateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void createAdminIfNeeded() {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            return;
        }

        try {
            if (administrateurRepository.findByEmail(adminEmail).isPresent()) {
                return;
            }

            Administrateur admin = new Administrateur();
            admin.setEmail(adminEmail);
            admin.setMotDePasse(passwordEncoder.encode(adminPassword));
            admin.setStatut(StatutCompte.ACTIF);
            administrateurRepository.save(admin);
            LOGGER.info("Compte administrateur créé pour {}.", adminEmail);
        } catch (DataAccessException exception) {
            LOGGER.warn("MongoDB n'est pas disponible : compte admin non créé.");
        }
    }
}
