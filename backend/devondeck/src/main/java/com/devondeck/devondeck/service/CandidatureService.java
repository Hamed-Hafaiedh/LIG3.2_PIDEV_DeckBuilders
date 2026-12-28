package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.devondeck.devondeck.model.Candidature;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.StatutCandidature;
import com.devondeck.devondeck.repository.CandidatureRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;
import com.devondeck.devondeck.repository.ProfilRepository;

@Service
public class CandidatureService {
    private final CandidatureRepository candidatureRepository;
    private final PosteRepository posteRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProfilRepository profilRepository;

    public CandidatureService(CandidatureRepository candidatureRepository, PosteRepository posteRepository,
            UtilisateurRepository utilisateurRepository, ProfilRepository profilRepository) {
        this.candidatureRepository = candidatureRepository;
        this.posteRepository = posteRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.profilRepository = profilRepository;
    }

    public Candidature postuler(String email, String posteId) {
        Developpeur developpeur = utilisateurRepository.findByEmail(email)
                .filter(Developpeur.class::isInstance).map(Developpeur.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Seul un développeur peut postuler."));
        if (!posteRepository.existsById(posteId)) {
            throw new IllegalArgumentException("Poste introuvable.");
        }
        if (profilRepository.findByDeveloppeurId(developpeur.getId()).isEmpty()) {
            throw new IllegalArgumentException("Vous devez créer votre profil professionnel avant de postuler.");
        }
        if (candidatureRepository.findByPosteIdAndDeveloppeurId(posteId, developpeur.getId()).isPresent()) {
            throw new IllegalArgumentException("Vous avez déjà postulé à cette offre.");
        }
        Candidature candidature = new Candidature();
        candidature.setPosteId(posteId);
        candidature.setDeveloppeurId(developpeur.getId());
        candidature.setDateCandidature(LocalDateTime.now());
        candidature.setStatut(StatutCandidature.EN_ATTENTE);
        return candidatureRepository.save(candidature);
    }

    public Candidature statutPourPoste(String email, String posteId) {
        Developpeur developpeur = utilisateurRepository.findByEmail(email)
                .filter(Developpeur.class::isInstance).map(Developpeur.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Seul un développeur peut consulter sa candidature."));
        return candidatureRepository.findByPosteIdAndDeveloppeurId(posteId, developpeur.getId())
                .orElseThrow(() -> new IllegalArgumentException("Aucune candidature trouvée."));
    }

    public List<Candidature> mesCandidatures(String email) {
        Developpeur developpeur = utilisateurRepository.findByEmail(email)
                .filter(Developpeur.class::isInstance).map(Developpeur.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Seul un développeur peut consulter ses candidatures."));
        return candidatureRepository.findByDeveloppeurIdOrderByDateCandidatureDesc(developpeur.getId());
    }

    public Page<Candidature> mesCandidatures(String email, Pageable pageable) {
        Developpeur developpeur = utilisateurRepository.findByEmail(email)
                .filter(Developpeur.class::isInstance).map(Developpeur.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Seul un développeur peut consulter ses candidatures."));
        return candidatureRepository.findByDeveloppeurId(developpeur.getId(), pageable);
    }

    public List<Candidature> candidaturesPourPoste(String email, String posteId) {
        Organisation organisation = utilisateurRepository.findByEmail(email)
                .filter(Organisation.class::isInstance).map(Organisation.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Seule une organisation peut consulter ces candidatures."));
        Poste poste = posteRepository.findById(posteId)
                .orElseThrow(() -> new IllegalArgumentException("Poste introuvable."));
        if (!organisation.getId().equals(poste.getOrganisationId())) {
            throw new IllegalArgumentException("Ce poste n'appartient pas à cette organisation.");
        }
        return candidatureRepository.findByPosteIdOrderByDateCandidatureDesc(posteId);
    }
}
