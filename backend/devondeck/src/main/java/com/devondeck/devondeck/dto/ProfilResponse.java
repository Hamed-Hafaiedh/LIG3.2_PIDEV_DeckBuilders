package com.devondeck.devondeck.dto;

import java.util.List;

/**
 * Données renvoyées au frontend après consultation ou mise à jour du profil développeur.
 */
public record ProfilResponse(
        String id,
        String developpeurId,
        String email,
        String nom,
        String prenom,
        String adresse,
        String ville,
        String biographie,
        List<String> langagesPrincipaux,
        List<String> competencesSupplementaires) {
}
