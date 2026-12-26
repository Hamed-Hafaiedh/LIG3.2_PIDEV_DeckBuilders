package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Publication;
import com.devondeck.devondeck.repository.PublicationRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Service
public class PublicationService {
    private final PublicationRepository publicationRepository;
    private final UtilisateurRepository utilisateurRepository;

    public PublicationService(PublicationRepository publicationRepository,
            UtilisateurRepository utilisateurRepository) {
        this.publicationRepository = publicationRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    public Publication create(String email, String titre, String contenu) {
        Organisation organisation = utilisateurRepository.findByEmail(email)
                .filter(Organisation.class::isInstance).map(Organisation.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Organisation introuvable."));
        if (titre == null || titre.isBlank()) {
            throw new IllegalArgumentException("Le titre est obligatoire.");
        }
        Publication publication = new Publication();
        publication.setOrganisationId(organisation.getId());
        publication.setTitre(titre.trim());
        publication.setContenu(contenu == null ? "" : contenu.trim());
        publication.setDatePublication(LocalDateTime.now());
        return publicationRepository.save(publication);
    }

    public List<Publication> mine(String email) {
        Organisation organisation = utilisateurRepository.findByEmail(email)
                .filter(Organisation.class::isInstance).map(Organisation.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Organisation introuvable."));
        return publicationRepository.findByOrganisationIdOrderByDatePublicationDesc(organisation.getId());
    }

    public Page<Publication> list(Pageable pageable) {
        return publicationRepository.findAllByOrderByDatePublicationDesc(pageable);
    }

    public boolean delete(String email, String id) {
        Organisation organisation = utilisateurRepository.findByEmail(email)
                .filter(Organisation.class::isInstance).map(Organisation.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Organisation introuvable."));
        Publication publication = publicationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Publication introuvable."));
        if (!organisation.getId().equals(publication.getOrganisationId())) {
            throw new IllegalArgumentException("Cette publication n'appartient pas à cette organisation.");
        }
        publicationRepository.delete(publication);
        return true;
    }
}
