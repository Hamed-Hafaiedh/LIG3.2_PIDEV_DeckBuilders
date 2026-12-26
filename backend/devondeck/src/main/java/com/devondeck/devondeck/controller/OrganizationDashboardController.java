package com.devondeck.devondeck.controller;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.OrganizationDashboardDTO;
import com.devondeck.devondeck.model.Candidature;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.Publication;
import com.devondeck.devondeck.model.StatutCandidature;
import com.devondeck.devondeck.model.StatutOffre;
import com.devondeck.devondeck.repository.CandidatureRepository;
import com.devondeck.devondeck.repository.FollowRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.PublicationRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@RestController
@RequestMapping("/organizations/dashboard")
public class OrganizationDashboardController {
    private final UtilisateurRepository utilisateurRepository;
    private final PosteRepository posteRepository;
    private final CandidatureRepository candidatureRepository;
    private final FollowRepository followRepository;
    private final PublicationRepository publicationRepository;

    public OrganizationDashboardController(UtilisateurRepository utilisateurRepository,
            PosteRepository posteRepository,
            CandidatureRepository candidatureRepository,
            FollowRepository followRepository,
            PublicationRepository publicationRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.posteRepository = posteRepository;
        this.candidatureRepository = candidatureRepository;
        this.followRepository = followRepository;
        this.publicationRepository = publicationRepository;
    }

    @GetMapping
    public ResponseEntity<OrganizationDashboardDTO> dashboard(Authentication authentication) {
        Organisation organisation = utilisateurRepository.findByEmail(authentication.getName())
                .filter(Organisation.class::isInstance).map(Organisation.class::cast).orElse(null);
        if (organisation == null) {
            return ResponseEntity.badRequest().build();
        }

        List<Poste> offers = posteRepository.findByOrganisationIdOrderByDatePublicationDesc(organisation.getId());
        long activeOffers = offers.stream()
                .filter(poste -> poste.getStatutOffre() == null || poste.getStatutOffre() == StatutOffre.OUVERTE)
                .count();
        long newApplications = offers.stream()
                .flatMap(poste -> candidatureRepository.findByPosteIdOrderByDateCandidatureDesc(poste.getId()).stream())
                .filter(application -> application.getStatut() == StatutCandidature.ENVOYEE)
                .count();
        long developerFollowers = followRepository.findByTargetOrganizationId(organisation.getId()).stream()
                .filter(follow -> "DEVELOPER".equals(follow.getFollowerRole())).count();

        List<OrganizationDashboardDTO.ActivityDTO> activity = new ArrayList<>();
        offers.stream().limit(5).forEach(poste -> activity.add(
                new OrganizationDashboardDTO.ActivityDTO(
                        poste.getId(), "OFFER", poste.getTitre(),
                        poste.getDatePublication() == null ? null : poste.getDatePublication().toString())));
        publicationRepository.findByOrganisationIdOrderByDatePublicationDesc(organisation.getId()).stream()
                .limit(5).forEach(publication -> activity.add(
                        new OrganizationDashboardDTO.ActivityDTO(
                                publication.getId(), "POST", publication.getTitre(),
                                publication.getDatePublication() == null ? null : publication.getDatePublication().toString())));
        activity.sort(Comparator.comparing(
                OrganizationDashboardDTO.ActivityDTO::date,
                Comparator.nullsLast(Comparator.naturalOrder())).reversed());

        return ResponseEntity.ok(new OrganizationDashboardDTO(
                activeOffers, newApplications, developerFollowers, activity.stream().limit(10).toList()));
    }
}
