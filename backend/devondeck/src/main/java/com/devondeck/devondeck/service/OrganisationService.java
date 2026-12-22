package com.devondeck.devondeck.service;

import java.util.Locale;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.UtilisateurRepository;
import com.devondeck.devondeck.repository.AdministrateurRepository;

@Service
public class OrganisationService {

    private final UtilisateurRepository utilisateurRepository;
    private final AdministrateurRepository administrateurRepository;

    public OrganisationService(
            UtilisateurRepository utilisateurRepository,
            AdministrateurRepository administrateurRepository) {

        this.utilisateurRepository = utilisateurRepository;
        this.administrateurRepository = administrateurRepository;
    }

    public Organisation modifierCompte(
            String id,
            String nomOrganisation,
            String contact,
            String email,
            String adresse,
            String ville) {

        Utilisateur utilisateur = utilisateurRepository
                .findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Organisation introuvable"));

        if (!(utilisateur instanceof Organisation)) {
            throw new IllegalArgumentException(
                    "Ce compte n'est pas une organisation");
        }

        Organisation organisation = (Organisation) utilisateur;

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "L'adresse e-mail est obligatoire");
        }

        email = email.trim().toLowerCase(Locale.ROOT);

        if (!email.equals(organisation.getEmail())
                && (utilisateurRepository.existsByEmail(email)
                || administrateurRepository.findByEmail(email).isPresent())) {

            throw new IllegalArgumentException(
                    "Cette adresse e-mail est deja utilisee");
        }

        organisation.setNomOrganisation(nomOrganisation);
        organisation.setContact(contact);
        organisation.setEmail(email);
        organisation.setAdresse(adresse);
        organisation.setVille(ville);

        return utilisateurRepository.save(organisation);
    }
}