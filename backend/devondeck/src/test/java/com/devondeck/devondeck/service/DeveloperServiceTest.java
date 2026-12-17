package com.devondeck.devondeck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.devondeck.devondeck.dto.ProfilProfessionnelDTO;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@ExtendWith(MockitoExtension.class)
class DeveloperServiceTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private ProfilRepository profilRepository;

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
}
