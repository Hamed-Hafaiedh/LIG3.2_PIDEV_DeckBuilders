package com.devondeck.devondeck.model;

public class ExigenceCompetence {

    private String competenceId;
    private StatutExigence statut;
    private Integer poids;

    public String getCompetenceId() {
        return competenceId;
    }

    public void setCompetenceId(String competenceId) {
        this.competenceId = competenceId;
    }

    public StatutExigence getStatut() {
        return statut;
    }

    public void setStatut(StatutExigence statut) {
        this.statut = statut;
    }

    public Integer getPoids() {
        return poids;
    }

    public void setPoids(Integer poids) {
        this.poids = poids;
    }
}
