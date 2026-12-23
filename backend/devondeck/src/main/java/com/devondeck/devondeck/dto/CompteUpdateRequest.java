package com.devondeck.devondeck.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Données envoyées pour modifier le compte du développeur connecté.
 * Le mot de passe est facultatif : s'il est vide ou absent, l'ancien mot de passe est conservé.
 */
public record CompteUpdateRequest(
        @NotBlank(message = "Le nom est obligatoire.") String nom,
        @NotBlank(message = "Le prénom est obligatoire.") String prenom,
        @NotBlank(message = "L'adresse e-mail est obligatoire.")
        @Email(message = "L'adresse e-mail est invalide.") String email,
        @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères.") String motDePasse,
        @NotBlank(message = "L'adresse est obligatoire.") String adresse,
        @NotBlank(message = "La ville est obligatoire.") String ville) {
}
