package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;

import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@ExtendWith(MockitoExtension.class)
class PosteServiceTest {

    @Mock
    private MongoTemplate mongoTemplate;

    @Mock
    private PosteRepository posteRepository;

    @Mock
    private CompetenceRepository competenceRepository;

    @Mock
    private UtilisateurRepository utilisateurRepository;

    private PosteService posteService;
    private Organisation organisation;

    @BeforeEach
    void setUp() {
        posteService = new PosteService(mongoTemplate, posteRepository, competenceRepository, utilisateurRepository);
        organisation = new Organisation();
        organisation.setId("organisation-1");
        organisation.setEmail("organisation@test.tn");
        when(utilisateurRepository.findByEmail(organisation.getEmail()))
                .thenReturn(Optional.of(organisation));
    }

    @Test
    void listeLesPostesUniquementPourLOrganisationConnecteeAvecPagination() {
        Pageable pageable = PageRequest.of(1, 10);
        Page<Poste> expected = new PageImpl<>(List.of(newPoste("organisation-1")));
        when(posteRepository.findByOrganisationId(organisation.getId(), pageable)).thenReturn(expected);

        Page<Poste> result = posteService.getPostes(organisation.getEmail(), pageable);

        assertSame(expected, result);
        verify(posteRepository).findByOrganisationId(organisation.getId(), pageable);
    }

    @Test
    void autoriseLeDetailDUnPosteDeLOrganisationConnectee() {
        Poste poste = newPoste(organisation.getId());
        when(posteRepository.findById("poste-1")).thenReturn(Optional.of(poste));

        assertSame(poste, posteService.getPoste(organisation.getEmail(), "poste-1"));
    }

    @Test
    void refuseLeDetailDUnPosteDUneAutreOrganisation() {
        Poste poste = newPoste("organisation-2");
        when(posteRepository.findById("poste-1")).thenReturn(Optional.of(poste));

        PosteService.PosteAccessDeniedException exception = assertThrows(
                PosteService.PosteAccessDeniedException.class,
                () -> posteService.getPoste(organisation.getEmail(), "poste-1"));

        assertEquals("Ce poste n'appartient pas à l'organisation connectée.", exception.getMessage());
    }

    private Poste newPoste(String organisationId) {
        Poste poste = new Poste();
        poste.setId("poste-1");
        poste.setOrganisationId(organisationId);
        poste.setTitre("Développeur Java");
        return poste;
    }
}
