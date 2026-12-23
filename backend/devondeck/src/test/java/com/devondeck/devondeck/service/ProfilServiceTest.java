package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.devondeck.dto.ProfilResponse;
import com.devondeck.devondeck.dto.ProfilUpdateRequest;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.model.TypeCompetence;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

/**
 * Tests unitaires de ProfilService (DOD-131 et DOD-138).
 */
@ExtendWith(MockitoExtension.class)
class ProfilServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private ProfilRepository profilRepository;

    @Mock
    private CompetenceRepository competenceRepository;

    @InjectMocks
    private ProfilService profilService;

    private Developpeur developpeur;
    private Profil profilExistant;
    private List<Competence> catalogue;

    @BeforeEach
    void setUp() {
        developpeur = new Developpeur();
        developpeur.setId("dev-1");
        developpeur.setEmail("dev@devondeck.com");
        developpeur.setNom("Ben Ali");
        developpeur.setPrenom("Sami");
        developpeur.setAdresse("10 Rue Habib Bourguiba");
        developpeur.setVille("Tunis");

        profilExistant = new Profil();
        profilExistant.setId("profil-1");
        profilExistant.setDeveloppeurId("dev-1");
        profilExistant.setBiographie("Ancienne biographie");
        profilExistant.setLangagesPrincipaux(List.of("Java"));
        profilExistant.setCompetencesSupplementaires(List.of("React"));

        catalogue = List.of(
                competence("c1", "Java", TypeCompetence.LANGAGE),
                competence("c2", "Python", TypeCompetence.LANGAGE),
                competence("c3", "JavaScript", TypeCompetence.LANGAGE),
                competence("c4", "TypeScript", TypeCompetence.LANGAGE),
                competence("c5", "C#", TypeCompetence.LANGAGE),
                competence("c6", "Go", TypeCompetence.LANGAGE),
                competence("c7", "Spring Boot", TypeCompetence.FRAMEWORK),
                competence("c8", "React", TypeCompetence.BIBLIOTHEQUE));
    }

    private void mockReadDeveloperAndProfile() {
        when(utilisateurRepository.findByEmail("dev@devondeck.com"))
                .thenReturn(Optional.of(developpeur));
        when(profilRepository.findByDeveloppeurId("dev-1"))
                .thenReturn(Optional.of(profilExistant));
    }

    private void mockExistingDeveloperAndProfile() {
        mockReadDeveloperAndProfile();
        when(utilisateurRepository.save(any(Developpeur.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(profilRepository.save(any(Profil.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    // ─── DOD-131 : Tests de la biographie ───────────────────────────────────

    @Test
    void shouldSaveValidBiography() {
        mockExistingDeveloperAndProfile();
        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null,
                "Développeur full-stack passionné par Java et React.",
                null, null);

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals("Développeur full-stack passionné par Java et React.", response.biographie());
    }

    @Test
    void shouldAllowSavingEmptyBiography() {
        mockExistingDeveloperAndProfile();
        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null,
                "",
                null, null);

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals("", response.biographie());
    }

    @Test
    void shouldModifyExistingBiographyWithoutLosingOtherFields() {
        mockExistingDeveloperAndProfile();
        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null,
                "Nouvelle biographie mise à jour.",
                null, null);

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals("Nouvelle biographie mise à jour.", response.biographie());
        assertEquals(List.of("Java"), response.langagesPrincipaux());
        assertEquals(List.of("React"), response.competencesSupplementaires());
    }

    @Test
    void shouldRejectBiographyExceedingMaxLength() {
        mockReadDeveloperAndProfile();
        String tooLongBio = "a".repeat(ProfilService.MAX_BIOGRAPHIE_LENGTH + 1);
        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null,
                tooLongBio,
                null, null);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> profilService.gererProfil("dev@devondeck.com", request));

        assertTrue(exception.getMessage().contains(String.valueOf(ProfilService.MAX_BIOGRAPHIE_LENGTH)));
    }

    // ─── DOD-138 : Tests du profil et de la limite de 5 langages ────────────

    @Test
    void scenario1_shouldModifyDeveloperProfileSuccessfully() {
        mockExistingDeveloperAndProfile();
        when(competenceRepository.findAll()).thenReturn(catalogue);

        ProfilUpdateRequest request = new ProfilUpdateRequest(
                "Trabelsi",
                "Amine",
                "25 Avenue de la Liberté",
                "Sfax",
                "Développeur backend Spring Boot",
                List.of("Java", "Python"),
                List.of("Spring Boot", "React"));

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals("Trabelsi", response.nom());
        assertEquals("Amine", response.prenom());
        assertEquals("25 Avenue de la Liberté", response.adresse());
        assertEquals("Sfax", response.ville());
        assertEquals("Développeur backend Spring Boot", response.biographie());
        assertEquals(List.of("Java", "Python"), response.langagesPrincipaux());
        assertEquals(List.of("Spring Boot", "React"), response.competencesSupplementaires());
    }

    @Test
    void scenario2_shouldSelectOneProgrammingLanguage() {
        mockExistingDeveloperAndProfile();
        when(competenceRepository.findAll()).thenReturn(catalogue);

        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null, null,
                List.of("Python"),
                null);

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals(List.of("Python"), response.langagesPrincipaux());
    }

    @Test
    void scenario3_shouldSelectFiveProgrammingLanguages() {
        mockExistingDeveloperAndProfile();
        when(competenceRepository.findAll()).thenReturn(catalogue);

        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null, null,
                List.of("Java", "Python", "JavaScript", "TypeScript", "C#"),
                null);

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals(5, response.langagesPrincipaux().size());
        assertEquals(List.of("Java", "Python", "JavaScript", "TypeScript", "C#"), response.langagesPrincipaux());
    }

    @Test
    void scenario4_shouldRejectSixProgrammingLanguages() {
        mockReadDeveloperAndProfile();
        when(competenceRepository.findAll()).thenReturn(catalogue);

        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null, null,
                List.of("Java", "Python", "JavaScript", "TypeScript", "C#", "Go"),
                null);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> profilService.gererProfil("dev@devondeck.com", request));

        assertTrue(exception.getMessage().contains("5"));
    }

    @Test
    void scenario5_shouldRejectUnknownSkillNotInCatalogue() {
        mockReadDeveloperAndProfile();
        when(competenceRepository.findAll()).thenReturn(catalogue);

        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null, null,
                List.of("LangageInexistant"),
                null);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> profilService.gererProfil("dev@devondeck.com", request));

        assertTrue(exception.getMessage().contains("catalogue"));
    }

    @Test
    void scenario6_shouldRejectNonLanguageCategoryInMainLanguages() {
        mockReadDeveloperAndProfile();
        when(competenceRepository.findAll()).thenReturn(catalogue);

        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null, null,
                List.of("Spring Boot"),
                null);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> profilService.gererProfil("dev@devondeck.com", request));

        assertTrue(exception.getMessage().contains("LANGAGE"));
    }

    @Test
    void scenario7_shouldAddAdditionalSkillsSuccessfully() {
        mockExistingDeveloperAndProfile();
        when(competenceRepository.findAll()).thenReturn(catalogue);

        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null, null,
                null,
                List.of("Spring Boot", "React"));

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals(List.of("Spring Boot", "React"), response.competencesSupplementaires());
    }

    @Test
    void scenario8_shouldPreserveExistingInfoWhenNotModified() {
        mockExistingDeveloperAndProfile();

        // Aucun champ modifié (tout est null)
        ProfilUpdateRequest request = new ProfilUpdateRequest(
                null, null, null, null, null, null, null);

        ProfilResponse response = profilService.gererProfil("dev@devondeck.com", request);

        assertEquals("Ben Ali", response.nom());
        assertEquals("Sami", response.prenom());
        assertEquals("10 Rue Habib Bourguiba", response.adresse());
        assertEquals("Tunis", response.ville());
        assertEquals("Ancienne biographie", response.biographie());
        assertEquals(List.of("Java"), response.langagesPrincipaux());
        assertEquals(List.of("React"), response.competencesSupplementaires());
    }

    private Competence competence(String id, String nom, TypeCompetence type) {
        Competence item = new Competence();
        item.setId(id);
        item.setNom(nom);
        item.setType(type);
        return item;
    }
}
