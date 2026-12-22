package com.devondeck.devondeck.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.devondeck.devondeck.config.TokenService;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Profil;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.model.TypeCompetence;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.ProfilRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

/**
 * Tests d'intégration HTTP/Sécurité pour PUT /developpeurs/me/profil (DOD-135 et DOD-138).
 */
@SpringBootTest
@AutoConfigureMockMvc
class ProfilControllerTest {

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

    private String developerToken;
    private String organizationToken;

    @BeforeEach
    void setUp() {
        developerToken = tokenService.createToken("dev-1", "dev@devondeck.com", "developer");
        organizationToken = tokenService.createToken("org-1", "org@devondeck.com", "organization");

        Developpeur developpeur = new Developpeur();
        developpeur.setId("dev-1");
        developpeur.setEmail("dev@devondeck.com");
        developpeur.setNom("Ben Ali");
        developpeur.setPrenom("Sami");
        developpeur.setVille("Tunis");
        developpeur.setStatut(StatutCompte.ACTIF);

        Organisation organisation = new Organisation();
        organisation.setId("org-1");
        organisation.setEmail("org@devondeck.com");
        organisation.setStatut(StatutCompte.ACTIF);

        when(utilisateurRepository.findById("dev-1")).thenReturn(Optional.of(developpeur));
        when(utilisateurRepository.findById("org-1")).thenReturn(Optional.of(organisation));

        Profil profil = new Profil();
        profil.setId("profil-1");
        profil.setDeveloppeurId("dev-1");
        profil.setBiographie("Bio initiale");

        Competence java = competence("1", "Java", TypeCompetence.LANGAGE);
        Competence python = competence("2", "Python", TypeCompetence.LANGAGE);
        Competence react = competence("3", "React", TypeCompetence.BIBLIOTHEQUE);

        when(utilisateurRepository.findByEmail("dev@devondeck.com")).thenReturn(Optional.of(developpeur));
        when(profilRepository.findByDeveloppeurId("dev-1")).thenReturn(Optional.of(profil));
        when(utilisateurRepository.save(any(Developpeur.class))).thenAnswer(inv -> inv.getArgument(0));
        when(profilRepository.save(any(Profil.class))).thenAnswer(inv -> inv.getArgument(0));
        when(competenceRepository.findAll()).thenReturn(List.of(java, python, react));
    }

    @Test
    void scenario9_unauthenticatedUserCannotModifyProfile() throws Exception {
        mockMvc.perform(put("/developpeurs/me/profil")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"biographie\":\"Tentative non authentifiée\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonDeveloperRoleCannotModifyDeveloperProfile() throws Exception {
        mockMvc.perform(put("/developpeurs/me/profil")
                .header("Authorization", "Bearer " + organizationToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"biographie\":\"Tentative organisation\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void authenticatedDeveloperCanUpdateProfileAndBiography() throws Exception {
        String body = """
                {
                  "ville": "Sousse",
                  "biographie": "Développeur Java & React",
                  "langagesPrincipaux": ["Java", "Python"],
                  "competencesSupplementaires": ["React"]
                }
                """;

        mockMvc.perform(put("/developpeurs/me/profil")
                .header("Authorization", "Bearer " + developerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("dev@devondeck.com"))
                .andExpect(jsonPath("$.ville").value("Sousse"))
                .andExpect(jsonPath("$.biographie").value("Développeur Java & React"))
                .andExpect(jsonPath("$.langagesPrincipaux[0]").value("Java"))
                .andExpect(jsonPath("$.competencesSupplementaires[0]").value("React"));
    }

    @Test
    void invalidCategoryForMainLanguageReturnsClearBadRequest() throws Exception {
        String body = """
                {
                  "langagesPrincipaux": ["React"]
                }
                """;

        mockMvc.perform(put("/developpeurs/me/profil")
                .header("Authorization", "Bearer " + developerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(
                        "La compétence 'React' doit appartenir à la catégorie LANGAGE pour être un langage principal."));
    }

    @Test
    void authenticatedDeveloperCanFetchCatalogue() throws Exception {
        mockMvc.perform(get("/developpeurs/competences")
                .header("Authorization", "Bearer " + developerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nom").value("Java"))
                .andExpect(jsonPath("$[0].type").value("LANGAGE"));
    }

    private Competence competence(String id, String nom, TypeCompetence type) {
        Competence item = new Competence();
        item.setId(id);
        item.setNom(nom);
        item.setType(type);
        return item;
    }
}
