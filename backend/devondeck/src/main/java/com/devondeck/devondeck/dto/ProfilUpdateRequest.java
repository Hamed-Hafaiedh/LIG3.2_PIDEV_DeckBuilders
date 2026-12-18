package com.devondeck.devondeck.dto;

import java.util.List;

/**
 * Données envoyées pour modifier le compte et le profil d'un développeur.
 * Si un champ vaut null, la valeur déjà enregistrée est conservée.
 */
public record ProfilUpdateRequest(
        String nom,
        String prenom,
        String adresse,
        String ville,
        String biographie,
        List<String> langagesPrincipaux,
        List<String> competencesSupplementaires) {
}
