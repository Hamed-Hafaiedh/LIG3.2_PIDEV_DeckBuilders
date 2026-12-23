package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.devondeck.devondeck.config.ProfilNotFoundException;
import com.devondeck.devondeck.dto.CompteUpdateRequest;
import com.devondeck.devondeck.dto.ProfilProfessionnelDTO;
import com.devondeck.devondeck.model.Administrateur;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@ExtendWith(MockitoExtension.class)
class DeveloperServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private ProfilRepository profilRepository;

    @Mock
    private AdministrateurRepository administrateurRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private DeveloperService developerService;

    @Test
    void getProfilProfessionnelReturnsFrenchProfileFields() {
        Developpeur developer = new Developpeur();
        developer.setId("developer-id");
        Profil profile = new Profil();
        profile.setBiographie("Developpeur Java");
        profile.setLangagesPrincipaux(List.of("Java", "Python"));
        profile.setCompetencesSupplementaires(List.of("Docker"));

        when(utilisateurRepository.findByEmail("developer@example.com"))
                .thenReturn(Optional.of(developer));
        when(profilRepository.findByDeveloppeurId("developer-id"))
                .thenReturn(Optional.of(profile));

        ProfilProfessionnelDTO result =
                developerService.getProfilProfessionnel("developer@example.com");

        assertNotNull(result);
        assertEquals("Developpeur Java", result.biographie());
        assertEquals(List.of("Java", "Python"), result.langagesPrincipaux());
        assertEquals(List.of("Docker"), result.competencesSupplementaires());
    }

    @Test
    void getProfilProfessionnelReturnsEmptyListsForEmptyProfile() {
        Developpeur developer = new Developpeur();
        developer.setId("developer-id");
        Profil profile = new Profil();

        when(utilisateurRepository.findByEmail("developer@example.com"))
                .thenReturn(Optional.of(developer));
        when(profilRepository.findByDeveloppeurId("developer-id"))
                .thenReturn(Optional.of(profile));

        ProfilProfessionnelDTO result =
                developerService.getProfilProfessionnel("developer@example.com");

        assertNotNull(result);
        assertEquals(List.of(), result.langagesPrincipaux());
        assertEquals(List.of(), result.competencesSupplementaires());
    }

    @Test
    void modifierCompteMetAJourLesInformationsSansChangerLeMotDePasse() {
        Developpeur developer = new Developpeur();
        developer.setId("dev-1");
        developer.setEmail("ancien@example.com");
        developer.setMotDePasse("ancien-hash");

        when(utilisateurRepository.findByEmail("ancien@example.com"))
                .thenReturn(Optional.of(developer));
        when(utilisateurRepository.existsByEmail("nouveau@example.com")).thenReturn(false);
        when(administrateurRepository.findByEmail("nouveau@example.com"))
                .thenReturn(Optional.empty());
        when(utilisateurRepository.save(any(Developpeur.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CompteUpdateRequest request = new CompteUpdateRequest(
                "  Jrab  ", " Khalil ", "  Nouveau@Example.com  ", null, "  Rue de Tunis  ", " Tunis ");

        DeveloperService.CompteResponse result =
                developerService.modifierCompte("ancien@example.com", request);

        assertEquals("dev-1", result.id());
        assertEquals("nouveau@example.com", result.email());
        assertEquals("developer", result.role());
        assertEquals("Jrab", result.nom());
        assertEquals("Khalil", result.prenom());
        assertEquals("Rue de Tunis", result.adresse());
        assertEquals("Tunis", result.ville());
        assertEquals("Jrab", developer.getNom());
        assertEquals("Khalil", developer.getPrenom());
        assertEquals("nouveau@example.com", developer.getEmail());
        assertEquals("Rue de Tunis", developer.getAdresse());
        assertEquals("Tunis", developer.getVille());
        assertEquals("ancien-hash", developer.getMotDePasse());
        verify(passwordEncoder, never()).encode(anyString());
        verify(utilisateurRepository).save(developer);
    }

    @Test
    void modifierCompteChiffreLeNouveauMotDePasse() {
        Developpeur developer = new Developpeur();
        developer.setId("dev-1");
        developer.setEmail("dev@example.com");
        developer.setMotDePasse("ancien-hash");

        when(utilisateurRepository.findByEmail("dev@example.com"))
                .thenReturn(Optional.of(developer));
        when(utilisateurRepository.save(any(Developpeur.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordEncoder.encode("nouveau123")).thenReturn("nouveau-hash");

        CompteUpdateRequest request = new CompteUpdateRequest(
                "Jrab", "Khalil", "dev@example.com", "nouveau123", "Rue de Tunis", "Tunis");

        developerService.modifierCompte("dev@example.com", request);

        assertEquals("nouveau-hash", developer.getMotDePasse());
        verify(passwordEncoder).encode("nouveau123");
        verify(utilisateurRepository).save(developer);
    }

    @Test
    void modifierCompteRefuseUnEmailDejaUtilise() {
        Developpeur developer = new Developpeur();
        developer.setId("dev-1");
        developer.setEmail("ancien@example.com");

        when(utilisateurRepository.findByEmail("ancien@example.com"))
                .thenReturn(Optional.of(developer));
        when(utilisateurRepository.existsByEmail("existant@example.com")).thenReturn(true);

        CompteUpdateRequest request = new CompteUpdateRequest(
                "Jrab", "Khalil", "existant@example.com", null, "Rue de Tunis", "Tunis");

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> developerService.modifierCompte("ancien@example.com", request));

        assertEquals("Cette adresse e-mail est déjà utilisée.", exception.getMessage());
        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void modifierCompteRefuseUnEmailUtiliseParUnAdministrateur() {
        Developpeur developer = new Developpeur();
        developer.setId("dev-1");
        developer.setEmail("ancien@example.com");

        when(utilisateurRepository.findByEmail("ancien@example.com"))
                .thenReturn(Optional.of(developer));
        when(utilisateurRepository.existsByEmail("admin@example.com")).thenReturn(false);
        when(administrateurRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.of(new Administrateur()));

        CompteUpdateRequest request = new CompteUpdateRequest(
                "Jrab", "Khalil", "admin@example.com", null, "Rue de Tunis", "Tunis");

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> developerService.modifierCompte("ancien@example.com", request));

        assertEquals("Cette adresse e-mail est déjà utilisée.", exception.getMessage());
        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void modifierCompteConserveLEmailActuelSansVerifierLesDoublons() {
        Developpeur developer = new Developpeur();
        developer.setId("dev-1");
        developer.setEmail("dev@example.com");

        when(utilisateurRepository.findByEmail("dev@example.com"))
                .thenReturn(Optional.of(developer));
        when(utilisateurRepository.save(any(Developpeur.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CompteUpdateRequest request = new CompteUpdateRequest(
                "Jrab", "Khalil", "  DEV@EXAMPLE.COM ", null, "Rue de Tunis", "Tunis");

        developerService.modifierCompte("dev@example.com", request);

        assertEquals("dev@example.com", developer.getEmail());
        verify(utilisateurRepository, never()).existsByEmail(anyString());
        verify(administrateurRepository, never()).findByEmail(anyString());
        verify(utilisateurRepository).save(developer);
    }

    @Test
    void modifierCompteRefuseUnDeveloppeurIntrouvable() {
        when(utilisateurRepository.findByEmail("inconnu@example.com"))
                .thenReturn(Optional.empty());

        CompteUpdateRequest request = new CompteUpdateRequest(
                "Jrab", "Khalil", "inconnu@example.com", null, "Rue de Tunis", "Tunis");

        assertThrows(
                ProfilNotFoundException.class,
                () -> developerService.modifierCompte("inconnu@example.com", request));

        verify(utilisateurRepository, never()).save(any());
    }
}
