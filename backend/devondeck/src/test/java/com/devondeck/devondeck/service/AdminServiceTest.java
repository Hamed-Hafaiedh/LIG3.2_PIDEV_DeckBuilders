package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.PosteRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private CompetenceRepository competenceRepository;

    @Mock
    private PosteRepository posteRepository;

    @Mock
    private ProfilRepository profilRepository;

    private AdminService adminService;

    @BeforeEach
    void setUp() {
        adminService = new AdminService(
                utilisateurRepository, competenceRepository, posteRepository, profilRepository);
    }

    // US-W42 : Vérifie la récupération du détail complet d'un compte développeur.
    @Test
    void retourneLeDetailDUnDeveloppeurAvecSonProfil() {
        Developpeur dev = new Developpeur();
        dev.setId("dev-1");
        dev.setNom("Guitouni");
        dev.setPrenom("Amine");
        dev.setEmail("amine@devondeck.tn");
        dev.setVille("Tunis");
        dev.setAdresse("Centre Ville");
        dev.setStatut(StatutCompte.ACTIF);
        dev.setDateInscription(LocalDateTime.of(2026, 12, 1, 10, 0));

        Profil profil = new Profil();
        profil.setDeveloppeurId("dev-1");
        profil.setBiographie("Développeur Full Stack Java/React");
        profil.setLangagesPrincipaux(List.of("Java", "JavaScript"));
        profil.setCompetencesSupplementaires(List.of("Spring Boot", "React"));

        when(utilisateurRepository.findById("dev-1")).thenReturn(Optional.of(dev));
        when(profilRepository.findByDeveloppeurId("dev-1")).thenReturn(Optional.of(profil));

        AdminService.UserDetailView detail = adminService.getUserDetail("dev-1");

        assertNotNull(detail);
        assertEquals("developer", detail.role());
        assertEquals("Amine Guitouni", detail.name());
        assertEquals("Tunis", detail.ville());
        assertTrue(detail.active());
        assertEquals("Développeur Full Stack Java/React", detail.biographie());
        assertEquals(List.of("Java", "JavaScript"), detail.langagesPrincipaux());
    }

    // US-W42 : Vérifie la récupération du détail d'un compte organisation avec le nombre de postes.
    @Test
    void retourneLeDetailDUneOrganisationAvecNombreDePostes() {
        Organisation org = new Organisation();
        org.setId("org-1");
        org.setNomOrganisation("TechPulse");
        org.setContact("Amira Ben Salah");
        org.setEmail("contact@techpulse.tn");
        org.setVille("Sousse");
        org.setStatut(StatutCompte.SUSPENDU);

        Poste poste = new Poste();
        poste.setId("poste-1");

        when(utilisateurRepository.findById("org-1")).thenReturn(Optional.of(org));
        when(posteRepository.findByOrganisationIdOrderByDatePublicationDesc("org-1"))
                .thenReturn(List.of(poste));

        AdminService.UserDetailView detail = adminService.getUserDetail("org-1");

        assertNotNull(detail);
        assertEquals("organization", detail.role());
        assertEquals("TechPulse", detail.nomOrganisation());
        assertEquals("Amira Ben Salah", detail.contact());
        assertEquals(1, detail.nombrePostes());
    }

    // US-W42 : Vérifie le cas où l'utilisateur n'existe pas.
    @Test
    void retourneNullSiUtilisateurIntrouvable() {
        when(utilisateurRepository.findById("inconnu")).thenReturn(Optional.empty());
        assertNull(adminService.getUserDetail("inconnu"));
    }
}
