package com.devondeck.devondeck.model;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "profils")
public class Profil {

    @Id
    private String id;

    // Lien 1-1 avec le développeur stocké dans utilisateurs.
    @Indexed(unique = true)
    private String developpeurId;

    private String biographie;
    private List<String> langagesPrincipaux = new ArrayList<>();
    private List<String> competencesSupplementaires = new ArrayList<>();

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDeveloppeurId() {
        return developpeurId;
    }

    public void setDeveloppeurId(String developpeurId) {
        this.developpeurId = developpeurId;
    }

    public String getBiographie() {
        return biographie;
    }

    public void setBiographie(String biographie) {
        this.biographie = biographie;
    }

    public List<String> getLangagesPrincipaux() {
        return langagesPrincipaux;
    }

    public void setLangagesPrincipaux(List<String> langagesPrincipaux) {
        this.langagesPrincipaux = langagesPrincipaux;
    }

    public List<String> getCompetencesSupplementaires() {
        return competencesSupplementaires;
    }

    public void setCompetencesSupplementaires(List<String> competencesSupplementaires) {
        this.competencesSupplementaires = competencesSupplementaires;
    }
}
