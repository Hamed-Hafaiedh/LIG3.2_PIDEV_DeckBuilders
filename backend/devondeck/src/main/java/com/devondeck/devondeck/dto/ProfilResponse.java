package com.devondeck.devondeck.dto;

import java.util.List;

import com.devondeck.devondeck.model.Profil;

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
    public ProfilResponse(
            String id, String developpeurId, String email, String nom, String prenom,
            String adresse, String ville, String biographie, List<String> langagesPrincipaux,
            List<String> competencesSupplementaires) {
        this(id, developpeurId, email, nom, prenom, adresse, ville, biographie, langagesPrincipaux,
                competencesSupplementaires, null, null, null, null, null, null, null, null, null, null, null);
    }
}
