package com.devondeck.devondeck.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PosteResumeDTO(
        String id,
        String titre,
        String description,
        LocalDateTime datePublication,
        List<String> competences) {
}
