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
}
