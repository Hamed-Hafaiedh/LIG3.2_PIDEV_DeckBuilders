
package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Administrateur;
import com.devondeck.devondeck.repository.UtilisateurRepository;
import com.devondeck.devondeck.repository.AdministrateurRepository;

@ExtendWith(MockitoExtension.class)
class OrganisationServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private AdministrateurRepository administrateurRepository;

    @InjectMocks
    private OrganisationService organisationService;

    @Test
    void modifierCompteAvecSucces() {

        Organisation organisation = new Organisation();
        organisation.setId("org-1");
        organisation.setEmail("ancien@example.com");

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.of(organisation));

        when(utilisateurRepository.existsByEmail("nouveau@example.com"))
                .thenReturn(false);

        when(administrateurRepository.findByEmail("nouveau@example.com"))
                .thenReturn(Optional.empty());

        when(utilisateurRepository.save(organisation))
                .thenReturn(organisation);

        Organisation result = organisationService.modifierCompte(
                "org-1",
                "DevOnDeck",
                "12345678",
                "nouveau@example.com",
                "Rue de Tunis",
                "Tunis"
        );

        assertNotNull(result);
        assertEquals("DevOnDeck", result.getNomOrganisation());
        assertEquals("12345678", result.getContact());
        assertEquals("nouveau@example.com", result.getEmail());
        assertEquals("Rue de Tunis", result.getAdresse());
        assertEquals("Tunis", result.getVille());

        verify(utilisateurRepository).save(organisation);
    }

    @Test
    void organisationIntrouvable() {

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.empty());

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> organisationService.modifierCompte(
                        "org-1", "DevOnDeck", "12345678",
                        "test@example.com", "Adresse", "Tunis"
                )
        );

        assertEquals("Organisation introuvable",
                exception.getMessage());

        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void compteNonOrganisation() {

        Developpeur developpeur = new Developpeur();

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.of(developpeur));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> organisationService.modifierCompte(
                        "org-1", "DevOnDeck", "12345678",
                        "test@example.com", "Adresse", "Tunis"
                )
        );

        assertEquals("Ce compte n'est pas une organisation",
                exception.getMessage());

        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void emailObligatoire() {

        Organisation organisation = new Organisation();

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.of(organisation));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> organisationService.modifierCompte(
                        "org-1", "DevOnDeck", "12345678",
                        "", "Adresse", "Tunis"
                )
        );

        assertEquals("L'adresse e-mail est obligatoire",
                exception.getMessage());

        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void emailDejaUtilise() {

        Organisation organisation = new Organisation();
        organisation.setEmail("ancien@example.com");

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.of(organisation));

        when(utilisateurRepository.existsByEmail("existant@example.com"))
                .thenReturn(true);

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> organisationService.modifierCompte(
                        "org-1", "DevOnDeck", "12345678",
                        "existant@example.com", "Adresse", "Tunis"
                )
        );

        assertEquals("Cette adresse e-mail est deja utilisee",
                exception.getMessage());

        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void conserverEmailActuel() {

        Organisation organisation = new Organisation();
        organisation.setEmail("test@example.com");

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.of(organisation));

        when(utilisateurRepository.save(organisation))
                .thenReturn(organisation);

        Organisation result = organisationService.modifierCompte(
                "org-1", "Nouveau nom", "12345678",
                "test@example.com", "Adresse", "Tunis"
        );

        assertEquals("Nouveau nom", result.getNomOrganisation());
        assertEquals("test@example.com", result.getEmail());

        verify(utilisateurRepository, never())
                .existsByEmail(anyString());

        verify(administrateurRepository, never())
                .findByEmail(anyString());

        verify(utilisateurRepository).save(organisation);
    }

    @Test
    void emailUtiliseParAdministrateur() {

        Organisation organisation = new Organisation();
        organisation.setEmail("ancien@example.com");

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.of(organisation));

        when(utilisateurRepository.existsByEmail("admin@example.com"))
                .thenReturn(false);

        when(administrateurRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.of(new Administrateur()));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> organisationService.modifierCompte(
                        "org-1", "DevOnDeck", "12345678",
                        "admin@example.com", "Adresse", "Tunis"
                )
        );

        assertEquals("Cette adresse e-mail est deja utilisee",
                exception.getMessage());

        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void normaliserEmail() {

        Organisation organisation = new Organisation();
        organisation.setEmail("ancien@example.com");

        when(utilisateurRepository.findById("org-1"))
                .thenReturn(Optional.of(organisation));

        when(utilisateurRepository.existsByEmail("nouveau@example.com"))
                .thenReturn(false);

        when(administrateurRepository.findByEmail("nouveau@example.com"))
                .thenReturn(Optional.empty());

        when(utilisateurRepository.save(organisation))
                .thenReturn(organisation);

        Organisation result = organisationService.modifierCompte(
                "org-1", "DevOnDeck", "12345678",
                "  NOUVEAU@EXAMPLE.COM  ", "Adresse", "Tunis"
        );

        assertEquals("nouveau@example.com", result.getEmail());

        verify(utilisateurRepository)
                .existsByEmail("nouveau@example.com");

        verify(administrateurRepository)
                .findByEmail("nouveau@example.com");

        verify(utilisateurRepository).save(organisation);
    }
}
