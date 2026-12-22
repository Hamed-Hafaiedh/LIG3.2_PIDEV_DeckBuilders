package com.devondeck.devondeck.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;

import com.devondeck.devondeck.service.PosteService;

public record PosteCreateDTO(

        @NotBlank(message = "Le titre du poste est obligatoire.")
        String titre,

        String description,

        List<PosteService.ExigenceRequest> exigences

) {
}