package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.devondeck.dto.ResultatMatching;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.ExigenceCompetence;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.ProfilRepository;

@ExtendWith(MockitoExtension.class)
class MatchingServiceTest {

    @Mock
    private ProfilRepository profilRepository;

    @Mock
    private CompetenceRepository competenceRepository;

    private MatchingService matchingService;
    private Developpeur developpeur;
    private Poste poste;

    @BeforeEach
    void setUp() {

        matchingService = new MatchingService(
                profilRepository,
                competenceRepository);

        developpeur = new Developpeur();
        developpeur.setId("dev-1");

        poste = new Poste();

        poste.setExigences(List.of(
                exigence("c1", 2),
                exigence("c2", 2),
                exigence("c3", 1)
        ));

        Competence java = competence("Java");
        Competence spring = competence("Spring Boot");
        Competence mongo = competence("MongoDB");

        when(competenceRepository.findById("c1"))
                .thenReturn(Optional.of(java));

        when(competenceRepository.findById("c2"))
                .thenReturn(Optional.of(spring));

        when(competenceRepository.findById("c3"))
                .thenReturn(Optional.of(mongo));
    }

    @Test
    void matchingZeroPourcent() {

        preparerProfil(List.of("Python"), List.of());

        ResultatMatching resultat =
                matchingService.calculer(developpeur, poste);

        assertEquals(0, resultat.pourcentage());
        assertTrue(resultat.profilComplet());

        assertTrue(resultat.details().stream()
                .noneMatch(ResultatMatching.DetailCompetence::acquise));
    }

    @Test
    void matchingPartiel() {

        preparerProfil(
                List.of("Java"),
                List.of("Spring Boot"));

        ResultatMatching resultat =
                matchingService.calculer(developpeur, poste);

        assertEquals(80, resultat.pourcentage());
        assertTrue(resultat.profilComplet());
        assertEquals(3, resultat.details().size());
        assertNotNull(resultat.dateCalcul());

        assertEquals(2L, resultat.details().stream()
                .filter(ResultatMatching.DetailCompetence::acquise)
                .count());
    }

    @Test
    void matchingCentPourcent() {

        preparerProfil(
                List.of("Java"),
                List.of("Spring Boot", "MongoDB"));

        ResultatMatching resultat =
                matchingService.calculer(developpeur, poste);

        assertEquals(100, resultat.pourcentage());

        assertTrue(resultat.details().stream()
                .allMatch(ResultatMatching.DetailCompetence::acquise));
    }

    @Test
    void profilAbsent() {

        when(profilRepository.findByDeveloppeurId("dev-1"))
                .thenReturn(Optional.empty());

        ResultatMatching resultat =
                matchingService.calculer(developpeur, poste);

        assertEquals(0, resultat.pourcentage());
        assertFalse(resultat.profilComplet());
        assertNotNull(resultat.message());
    }

    @Test
    void profilSansCompetences() {

        preparerProfil(List.of(), List.of());

        ResultatMatching resultat =
                matchingService.calculer(developpeur, poste);

        assertEquals(0, resultat.pourcentage());
        assertFalse(resultat.profilComplet());
    }

    @Test
    void matchingIgnoreMajusculesEtEspaces() {

        preparerProfil(
                List.of("  JAVA  "),
                List.of("spring boot", "mongodb"));

        ResultatMatching resultat =
                matchingService.calculer(developpeur, poste);

        assertEquals(100, resultat.pourcentage());
    }

    private void preparerProfil(
            List<String> langages,
            List<String> competences) {

        Profil profil = new Profil();

        profil.setDeveloppeurId("dev-1");
        profil.setLangagesPrincipaux(langages);
        profil.setCompetencesSupplementaires(competences);

        when(profilRepository.findByDeveloppeurId("dev-1"))
                .thenReturn(Optional.of(profil));
    }

    private ExigenceCompetence exigence(
            String id,
            int poids) {

        ExigenceCompetence exigence =
                new ExigenceCompetence();

        exigence.setCompetenceId(id);
        exigence.setPoids(poids);

        return exigence;
    }

    private Competence competence(String nom) {

        Competence competence = mock(Competence.class);

        when(competence.getNom()).thenReturn(nom);

        return competence;
    }
}