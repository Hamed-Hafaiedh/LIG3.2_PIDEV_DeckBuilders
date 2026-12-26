package com.devondeck.devondeck.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Getter;
import lombok.Setter;

@Document(collection = "publications")
@Getter
@Setter
public class Publication {
    @Id
    private String id;
    private String organisationId;
    private String titre;
    private String contenu;
    private LocalDateTime datePublication;
}
