package com.devondeck.devondeck.model;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.TypeAlias;

/** Spécialisation de Utilisateur correspondant à l'acteur Organisation du diagramme. */
@Document(collection = "utilisateurs")
@TypeAlias("ORGANISATION")
public class Organisation extends Utilisateur {

    private String nomOrganisation;
    private String contact;
    private String logoUrl;

    public String getNomOrganisation() {
        return nomOrganisation;
    }

    public void setNomOrganisation(String nomOrganisation) {
        this.nomOrganisation = nomOrganisation;
    }

    public String getContact() {
        return contact;
    }

    public void setContact(String contact) {
        this.contact = contact;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }
}
