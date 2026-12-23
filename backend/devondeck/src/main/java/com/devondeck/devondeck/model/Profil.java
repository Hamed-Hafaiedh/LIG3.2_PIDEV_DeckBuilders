package com.devondeck.devondeck.model;

import java.util.ArrayList;
import java.util.List;

import lombok.Getter;
import lombok.Setter;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "profils")
@Getter
@Setter
public class Profil {

    @Id
    private String id;

    // Lien 1-1 avec le développeur stocké dans utilisateurs.
    @Indexed(unique = true)
    private String developpeurId;

    private String biographie;
    private List<String> langagesPrincipaux = new ArrayList<>();
    private List<String> competencesSupplementaires = new ArrayList<>();
    private String titreProfessionnel;
    private String disponibilite;
    private String photoUrl;
    private String cvUrl;
    private List<Experience> experiences = new ArrayList<>();
    private List<Education> formations = new ArrayList<>();
    private List<Project> projets = new ArrayList<>();
    private List<String> langues = new ArrayList<>();
    private List<String> certifications = new ArrayList<>();
    private Links liens = new Links();
    private PreferencesEmploi preferencesEmploi = new PreferencesEmploi();

    @Getter @Setter
    public static class Experience {
        private String poste;
        private String entreprise;
        private String debut;
        private String fin;
        private String description;
    }

    @Getter @Setter
    public static class Education {
        private String diplome;
        private String etablissement;
        private String debut;
        private String fin;
    }

    @Getter @Setter
    public static class Project {
        private String nom;
        private String description;
        private String lien;
    }

    @Getter @Setter
    public static class Links {
        private String github;
        private String linkedin;
        private String portfolio;
    }

    @Getter @Setter
    public static class PreferencesEmploi {
        private String roleSouhaite;
        private String typeContrat;
        private String modeTravail;
        private String localisation;
        private Double salaireAttendu;
        private boolean salairePrivé;
    }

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
