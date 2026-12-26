package com.devondeck.devondeck.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Getter;
import lombok.Setter;

@Document(collection = "follows")
@CompoundIndex(
        name = "unique_follow",
        def = "{'followerId': 1, 'targetOrganizationId': 1}",
        unique = true)
@Getter
@Setter
public class Follow {
    @Id
    private String id;
    private String followerId;
    private String followerRole;
    private String targetOrganizationId;
    private LocalDateTime dateSuivi;
}
