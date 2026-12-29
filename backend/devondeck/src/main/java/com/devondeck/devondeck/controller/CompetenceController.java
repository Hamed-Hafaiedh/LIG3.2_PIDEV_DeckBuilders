package com.devondeck.devondeck.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.CompetenceDto;
import com.devondeck.devondeck.model.TypeCompetence;
import com.devondeck.devondeck.service.ProfilService;

@RestController
@RequestMapping("/competences")
public class CompetenceController {
    private final ProfilService profilService;

    public CompetenceController(ProfilService profilService) {
        this.profilService = profilService;
    }

    @GetMapping
    public ResponseEntity<List<CompetenceDto>> getCompetences(
            @RequestParam(required = false) TypeCompetence type) {
        return ResponseEntity.ok(profilService.getCatalogueCompetences(type));
    }
}
