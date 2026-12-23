package com.devondeck.devondeck.dto;

import java.util.List;

import com.devondeck.devondeck.model.Profil;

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
        List<String> competencesSupplementaires,
        String titreProfessionnel,
        String disponibilite,
        String photoUrl,
        String cvUrl,
        List<Profil.Experience> experiences,
        List<Profil.Education> formations,
        List<Profil.Project> projets,
        List<String> langues,
        List<String> certifications,
        Profil.Links liens,
        Profil.PreferencesEmploi preferencesEmploi) {
    public ProfilUpdateRequest(
            String nom,
            String prenom,
            String adresse,
            String ville,
            String biographie,
            List<String> langagesPrincipaux,
            List<String> competencesSupplementaires) {
        this(nom, prenom, adresse, ville, biographie, langagesPrincipaux, competencesSupplementaires,
                    null, null, null, null, null, null, null, null, null, null, null);
    }
}
