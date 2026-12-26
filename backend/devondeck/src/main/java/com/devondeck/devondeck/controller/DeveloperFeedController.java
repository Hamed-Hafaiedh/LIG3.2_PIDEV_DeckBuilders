package com.devondeck.devondeck.controller;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.DeveloperFeedItemDTO;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.ExigenceCompetence;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.Publication;
import com.devondeck.devondeck.model.StatutOffre;
import com.devondeck.devondeck.repository.FollowRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.PublicationRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@RestController
@RequestMapping("/developers/feed")
public class DeveloperFeedController {
    private final PosteRepository posteRepository;
    private final PublicationRepository publicationRepository;
    private final FollowRepository followRepository;
    private final UtilisateurRepository utilisateurRepository;

    public DeveloperFeedController(PosteRepository posteRepository,
            PublicationRepository publicationRepository,
            FollowRepository followRepository,
            UtilisateurRepository utilisateurRepository) {
        this.posteRepository = posteRepository;
        this.publicationRepository = publicationRepository;
        this.followRepository = followRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping
    public ResponseEntity<Page<DeveloperFeedItemDTO>> feed(
            Authentication authentication,
            @PageableDefault(size = 10) Pageable pageable) {
        Developpeur developer = utilisateurRepository.findByEmail(authentication.getName())
                .filter(Developpeur.class::isInstance).map(Developpeur.class::cast).orElse(null);
        Set<String> followed = developer == null ? Set.of() : new HashSet<>(
                followRepository.findByFollowerId(developer.getId()).stream()
                        .map(follow -> follow.getTargetOrganizationId()).toList());

        List<DeveloperFeedItemDTO> items = new ArrayList<>();
        for (Poste poste : posteRepository.findAllByOrderByDatePublicationDesc()) {
            if (poste.getStatutOffre() != null && poste.getStatutOffre() != StatutOffre.OUVERTE) {
                continue;
            }
            Organisation organisation = findOrganisation(poste.getOrganisationId());
            List<String> skills = poste.getExigences() == null ? List.of()
                    : poste.getExigences().stream()
                            .map(ExigenceCompetence::getCompetenceId)
                            .filter(value -> value != null).toList();
            items.add(new DeveloperFeedItemDTO(
                    poste.getId(), "OFFER", poste.getOrganisationId(),
                    organisation == null ? null : organisation.getNomOrganisation(),
                    poste.getTitre(), poste.getDescription(), poste.getDatePublication(), skills,
                    poste.getTypeContrat(), poste.getLocalisation(), poste.isTeletravail(),
                    followed.contains(poste.getOrganisationId())));
        }
        for (Publication publication : publicationRepository.findAll()) {
            Organisation organisation = findOrganisation(publication.getOrganisationId());
            items.add(new DeveloperFeedItemDTO(
                    publication.getId(), "POST", publication.getOrganisationId(),
                    organisation == null ? null : organisation.getNomOrganisation(),
                    publication.getTitre(), publication.getContenu(), publication.getDatePublication(),
                    List.of(), null, null, false,
                    followed.contains(publication.getOrganisationId())));
        }

        Comparator<DeveloperFeedItemDTO> newest = Comparator
                .comparing(DeveloperFeedItemDTO::datePublication,
                        Comparator.nullsLast(Comparator.naturalOrder()))
                .reversed();
        items.sort(Comparator.comparing(DeveloperFeedItemDTO::followedOrganization)
                .reversed().thenComparing(newest));

        int from = (int) pageable.getOffset();
        int to = Math.min(from + pageable.getPageSize(), items.size());
        List<DeveloperFeedItemDTO> pageItems = from >= items.size() ? List.of() : items.subList(from, to);
        return ResponseEntity.ok(new PageImpl<>(pageItems, pageable, items.size()));
    }

    private Organisation findOrganisation(String id) {
        if (id == null) return null;
        return utilisateurRepository.findById(id)
                .filter(Organisation.class::isInstance).map(Organisation.class::cast).orElse(null);
    }
}
