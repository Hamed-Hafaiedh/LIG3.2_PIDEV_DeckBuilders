package com.devondeck.devondeck.controller;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.PosteDetailDTO;
import com.devondeck.devondeck.dto.PosteResumeDTO;
import com.devondeck.devondeck.service.PosteService;

@RestController
@RequestMapping("/postes")
public class PosteController {

    private final PosteService posteService;

    public PosteController(PosteService posteService) {
        this.posteService = posteService;
    }

    @GetMapping
    public Page<PosteResumeDTO> list(
            @RequestParam(required = false) String titre,
            @RequestParam(required = false) String competence,
            @PageableDefault(size = 10, sort = "datePublication", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return posteService.search(titre, competence, pageable);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDetail(@PathVariable String id) {
        return posteService.getDetail(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Poste introuvable.")));
    }
}
