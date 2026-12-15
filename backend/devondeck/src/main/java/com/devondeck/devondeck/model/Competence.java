package com.devondeck.devondeck.model;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "competences")
public class Competence {

    @Id
    private String id;

    private String nom;
    private TypeCompetence type;
    private List<String> technologiesProches = new ArrayList<>();

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public TypeCompetence getType() {
        return type;
    }

    public void setType(TypeCompetence type) {
        this.type = type;
    }

    public List<String> getTechnologiesProches() {
        return technologiesProches;
    }

    public void setTechnologiesProches(List<String> technologiesProches) {
        this.technologiesProches = technologiesProches;
    }
}
