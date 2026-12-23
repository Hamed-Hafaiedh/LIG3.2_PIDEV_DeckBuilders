package com.devondeck.devondeck.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.devondeck.devondeck.config.TokenService;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

/**
 * Tests HTTP et sécurité de PUT /developpeurs/me (DOD-54 / DOD-191).
 */
@SpringBootTest
@AutoConfigureMockMvc
class CompteDeveloppeurControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TokenService tokenService;

    @MockitoBean
    private UtilisateurRepository utilisateurRepository;

    @MockitoBean
    private AdministrateurRepository administrateurRepository;

    @MockitoBean
    private ProfilRepository profilRepository;

    @MockitoBean
    private CompetenceRepository competenceRepository;

    @MockitoBean
    private PasswordEncoder passwordEncoder;

    private String developerToken;
    private String organizationToken;
    private Developpeur developpeur;

    @BeforeEach
    void setUp() {
        developerToken = tokenService.createToken("dev-1", "dev@devondeck.com", "developer");
        organizationToken = tokenService.createToken("org-1", "org@devondeck.com", "organization");

        developpeur = new Developpeur();
        developpeur.setId("dev-1");
        developpeur.setEmail("dev@devondeck.com");
        developpeur.setNom("Ben Ali");
        developpeur.setPrenom("Sami");
        developpeur.setAdresse("Rue de Tunis");
        developpeur.setVille("Tunis");
        developpeur.setMotDePasse("ancien-hash");
        developpeur.setStatut(StatutCompte.ACTIF);

        Organisation organisation = new Organisation();
        organisation.setId("org-1");
        organisation.setEmail("org@devondeck.com");
        organisation.setStatut(StatutCompte.ACTIF);

        when(utilisateurRepository.findById("dev-1")).thenReturn(Optional.of(developpeur));
        when(utilisateurRepository.findById("org-1")).thenReturn(Optional.of(organisation));
        when(utilisateurRepository.findByEmail("dev@devondeck.com"))
                .thenReturn(Optional.of(developpeur));
        when(utilisateurRepository.save(any(Utilisateur.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordEncoder.encode("nouveau123")).thenReturn("nouveau-hash");
    }

    @Test
    void unauthenticatedUserCannotModifyAccount() throws Exception {
        mockMvc.perform(put("/developpeurs/me")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "nom": "Ben Ali",
                          "prenom": "Sami",
                          "email": "new@devondeck.com",
                          "adresse": "Rue de Tunis",
                          "ville": "Tunis"
                        }
                        """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void organizationCannotModifyDeveloperAccount() throws Exception {
        mockMvc.perform(put("/developpeurs/me")
                .header("Authorization", "Bearer " + organizationToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "nom": "Ben Ali",
                          "prenom": "Sami",
                          "email": "new@devondeck.com",
                          "adresse": "Rue de Tunis",
                          "ville": "Tunis"
                        }
                        """))
                .andExpect(status().isForbidden());
    }

    @Test
    void authenticatedDeveloperCanModifyAccount() throws Exception {
        when(utilisateurRepository.existsByEmail("new@devondeck.com")).thenReturn(false);
        when(administrateurRepository.findByEmail("new@devondeck.com"))
                .thenReturn(Optional.empty());

        mockMvc.perform(put("/developpeurs/me")
                .header("Authorization", "Bearer " + developerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "nom": "Jrab",
                          "prenom": "Khalil",
                          "email": "new@devondeck.com",
                          "motDePasse": "nouveau123",
                          "adresse": "Rue de Sousse",
                          "ville": "Sousse"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("dev-1"))
                .andExpect(jsonPath("$.email").value("new@devondeck.com"))
                .andExpect(jsonPath("$.role").value("developer"))
                .andExpect(jsonPath("$.nom").value("Jrab"))
                .andExpect(jsonPath("$.prenom").value("Khalil"))
                .andExpect(jsonPath("$.adresse").value("Rue de Sousse"))
                .andExpect(jsonPath("$.ville").value("Sousse"));

        verify(passwordEncoder).encode("nouveau123");
        verify(utilisateurRepository).save(developpeur);
    }

    @Test
    void developerCanModifyAccountWithoutChangingPassword() throws Exception {
        when(utilisateurRepository.save(any(Utilisateur.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(put("/developpeurs/me")
                .header("Authorization", "Bearer " + developerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "nom": "Jrab",
                          "prenom": "Khalil",
                          "email": "dev@devondeck.com",
                          "adresse": "Rue de Sousse",
                          "ville": "Sousse"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("dev@devondeck.com"))
                .andExpect(jsonPath("$.nom").value("Jrab"));

        verify(passwordEncoder, never()).encode(any());
        verify(utilisateurRepository).save(developpeur);
    }

    @Test
    void duplicateEmailReturnsClearBadRequest() throws Exception {
        when(utilisateurRepository.existsByEmail("existant@devondeck.com")).thenReturn(true);

        mockMvc.perform(put("/developpeurs/me")
                .header("Authorization", "Bearer " + developerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "nom": "Jrab",
                          "prenom": "Khalil",
                          "email": "existant@devondeck.com",
                          "adresse": "Rue de Sousse",
                          "ville": "Sousse"
                        }
                        """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Cette adresse e-mail est déjà utilisée."));

        verify(utilisateurRepository, never()).save(any());
    }

    @Test
    void invalidRequestReturnsBadRequest() throws Exception {
        mockMvc.perform(put("/developpeurs/me")
                .header("Authorization", "Bearer " + developerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "nom": "",
                          "prenom": "Khalil",
                          "email": "email-invalide",
                          "motDePasse": "123",
                          "adresse": "Rue de Sousse",
                          "ville": "Sousse"
                        }
                        """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        verify(utilisateurRepository, never()).save(any());
    }
}
