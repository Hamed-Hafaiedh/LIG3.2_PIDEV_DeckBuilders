package com.devondeck.devondeck.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import com.devondeck.devondeck.service.PosteService;

class OrganisationPosteControllerTest {

    @Test
    void retourne403PourUnPosteDUneAutreOrganisation() {
        PosteService posteService = mock(PosteService.class);
        PosteController controller = new PosteController(posteService);
        Authentication authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("organisation@test.tn");
        when(posteService.getPoste("organisation@test.tn", "poste-1"))
                .thenThrow(new PosteService.PosteAccessDeniedException());

        ResponseEntity<?> response = controller.getMyPoste(authentication, "poste-1");

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
    }

    // US-W26 : Vérifie le code 403 lors de la modification d'un poste d'une autre organisation.
    @Test
    void retourne403LorsModificationPosteAutreOrganisation() {
        PosteService posteService = mock(PosteService.class);
        PosteController controller = new PosteController(posteService);
        Authentication authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("organisation@test.tn");
        when(posteService.updatePoste("organisation@test.tn", "poste-1", "Titre", "Desc", java.util.List.of()))
                .thenThrow(new PosteService.PosteAccessDeniedException());

        ResponseEntity<?> response = controller.updatePoste(
                authentication,
                "poste-1",
                new PosteController.PosteRequest("Titre", "Desc", java.util.List.of()));

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
    }

    // US-W27 : Vérifie le code 204 lors de la suppression réussie d'un poste.
    @Test
    void retourne204LorsSuppressionPoste() {
        PosteService posteService = mock(PosteService.class);
        PosteController controller = new PosteController(posteService);
        Authentication authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("organisation@test.tn");
        when(posteService.deletePoste("organisation@test.tn", "poste-1")).thenReturn(true);

        ResponseEntity<?> response = controller.deletePoste(authentication, "poste-1");

        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
    }
}
