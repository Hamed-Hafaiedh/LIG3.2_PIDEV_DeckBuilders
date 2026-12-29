package com.devondeck.devondeck.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Getter;
import lombok.Setter;

@Document(collection = "candidatures")
@CompoundIndex(name = "unique_candidature", def = "{'posteId': 1, 'developpeurId': 1}", unique = true)
@Getter
@Setter
public class Candidature {
    @Id
    private String id;
    private String posteId;
    private String developpeurId;
    private LocalDateTime dateCandidature;
    private StatutCandidature statut = StatutCandidature.EN_ATTENTE;
}
