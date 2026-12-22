package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.mongodb.core.MongoTemplate;

import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@ExtendWith(MockitoExtension.class)
class PosteCreationServiceTest {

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
        posteService = new PosteService(
                mongoTemplate,
                posteRepository,
                competenceRepository,
                utilisateurRepository);

        organisation = new Organisation();
        organisation.setId("organisation-1");
        organisation.setEmail("organisation@test.tn");
    }

    @Test
    void creationPosteAvecSucces() {

        when(utilisateurRepository.findByEmail(
                organisation.getEmail()))
                .thenReturn(Optional.of(organisation));

        when(posteRepository.save(any(Poste.class)))
                .thenAnswer(invocation -> {
                    Poste poste = invocation.getArgument(0);
                    poste.setId("poste-1");
                    return poste;
                });

        Poste result = posteService.createPoste(
                organisation.getEmail(),
                "Developpeur Java",
                "Developpement API Spring Boot",
                List.of());

        assertNotNull(result);
        assertEquals("poste-1", result.getId());
        assertEquals("Developpeur Java", result.getTitre());
        assertEquals("Developpement API Spring Boot",
                result.getDescription());

        verify(posteRepository).save(any(Poste.class));
    }

    @Test
    void refuseTitreVide() {

        when(utilisateurRepository.findByEmail(
                organisation.getEmail()))
                .thenReturn(Optional.of(organisation));

        assertThrows(IllegalArgumentException.class,
                () -> posteService.createPoste(
                        organisation.getEmail(),
                        "   ",
                        "Description",
                        List.of()));

        verify(posteRepository, never())
                .save(any(Poste.class));
    }

    @Test
    void refuseTitreNull() {

        when(utilisateurRepository.findByEmail(
                organisation.getEmail()))
                .thenReturn(Optional.of(organisation));

        assertThrows(IllegalArgumentException.class,
                () -> posteService.createPoste(
                        organisation.getEmail(),
                        null,
                        "Description",
                        List.of()));

        verify(posteRepository, never())
                .save(any(Poste.class));
    }

    @Test
    void genereDatePublicationAutomatiquement() {

        when(utilisateurRepository.findByEmail(
                organisation.getEmail()))
                .thenReturn(Optional.of(organisation));

        when(posteRepository.save(any(Poste.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0));

        LocalDateTime avant = LocalDateTime.now();

        Poste result = posteService.createPoste(
                organisation.getEmail(),
                "Developpeur React",
                "Frontend",
                List.of());

        LocalDateTime apres = LocalDateTime.now();

        assertNotNull(result.getDatePublication());

        assertFalse(result.getDatePublication()
                .isBefore(avant));

        assertFalse(result.getDatePublication()
                .isAfter(apres));
    }

    @Test
    void associePosteOrganisationConnectee() {

        when(utilisateurRepository.findByEmail(
                organisation.getEmail()))
                .thenReturn(Optional.of(organisation));

        when(posteRepository.save(any(Poste.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0));

        Poste result = posteService.createPoste(
                organisation.getEmail(),
                "Developpeur Full Stack",
                "Java et React",
                List.of());

        assertEquals("organisation-1",
                result.getOrganisationId());
    }

    @Test
    void refuseOrganisationIntrouvable() {

        when(utilisateurRepository.findByEmail(
                "inconnu@test.tn"))
                .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> posteService.createPoste(
                        "inconnu@test.tn",
                        "Developpeur Java",
                        "Description",
                        List.of()));

        verify(posteRepository, never())
                .save(any(Poste.class));
    }
}