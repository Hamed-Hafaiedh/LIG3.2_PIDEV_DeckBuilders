package com.devondeck.devondeck.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "postes")
public class Poste {

    @Id
    private String id;

    private String titre;
    private String description;
    private LocalDateTime datePublication;
    private List<ExigenceCompetence> exigences = new ArrayList<>();

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getDatePublication() {
        return datePublication;
    }

    public void setDatePublication(LocalDateTime datePublication) {
        this.datePublication = datePublication;
    }

    public List<ExigenceCompetence> getExigences() {
        return exigences;
    }

    public void setExigences(List<ExigenceCompetence> exigences) {
        this.exigences = exigences;
    }
}
