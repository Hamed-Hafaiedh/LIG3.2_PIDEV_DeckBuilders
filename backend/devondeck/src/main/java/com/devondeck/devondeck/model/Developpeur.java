package com.devondeck.devondeck.model;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.TypeAlias;

/** Spécialisation de Utilisateur correspondant à l'acteur Développeur du diagramme. */
@Document(collection = "utilisateurs")
@TypeAlias("DEVELOPPEUR")
public class Developpeur extends Utilisateur {

    private String nom;
    private String prenom;

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }
}
