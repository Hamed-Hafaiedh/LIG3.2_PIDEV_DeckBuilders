package com.devondeck.devondeck.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.devondeck.devondeck.service.AdminService;

class AdminControllerTest {

    // US-W42 : Vérifie le code 200 et le corps retourné quand le compte existe.
    @Test
    void retourne200AvecDetailCompte() {
        AdminService adminService = mock(AdminService.class);
        AdminController controller = new AdminController(adminService);
        AdminService.UserDetailView detail = new AdminService.UserDetailView(
                "user-1",
                "Amine Guitouni",
                "amine@devondeck.tn",
                "developer",
                true,
                "ACTIF",
                "Rue de la Liberté",
                "Tunis",
                LocalDateTime.now(),
                "Guitouni",
                "Amine",
                null,
                null,
                "Bio test",
                List.of("Java"),
                List.of("React"),
                0);

        when(adminService.getUserDetail("user-1")).thenReturn(detail);

        ResponseEntity<?> response = controller.getUserDetail("user-1");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(detail, response.getBody());
    }

    // US-W42 : Vérifie le code 404 quand le compte est introuvable.
    @Test
    void retourne404SiCompteIntrouvable() {
        AdminService adminService = mock(AdminService.class);
        AdminController controller = new AdminController(adminService);
        when(adminService.getUserDetail("inconnu")).thenReturn(null);

        ResponseEntity<?> response = controller.getUserDetail("inconnu");

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }
}
