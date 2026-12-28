package com.devondeck.devondeck.controller;

import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.dto.PosteCreateDTO;
import com.devondeck.devondeck.dto.PosteDetailDTO;
import com.devondeck.devondeck.dto.PosteResumeDTO;
import com.devondeck.devondeck.dto.SkillGapDTO;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.service.PosteService;

@RestController
public class PosteController {

    private final PosteService posteService;

    public PosteController(PosteService posteService) {
        this.posteService = posteService;
    }

    @GetMapping("/postes")
    public Page<PosteResumeDTO> list(
            @RequestParam(required = false) String titre,
            @RequestParam(required = false) String competence,
            @RequestParam(required = false) String typeContrat,
            @RequestParam(required = false) String localisation,
            @RequestParam(required = false) Boolean teletravail,
            @PageableDefault(
                    size = 10,
                    sort = "datePublication",
                    direction = Sort.Direction.DESC)
            Pageable pageable) {

        if (typeContrat == null && localisation == null && teletravail == null) {
            return posteService.search(titre, competence, pageable);
        }
        return posteService.search(titre, competence, typeContrat, localisation, teletravail, pageable);
    }

    @GetMapping("/postes/{id}")
    public ResponseEntity<?> getDetail(@PathVariable String id) {

        return posteService.getDetail(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.status(HttpStatus.NOT_FOUND)
                                .body(Map.of("message", "Poste introuvable.")));
    }

    @GetMapping("/postes/{id}/skill-gap")
    public ResponseEntity<?> getSkillGap(
            Authentication authentication,
            @PathVariable String id) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentification requise."));
        }
        try {
            SkillGapDTO skillGap = posteService.getSkillGap(authentication.getName(), id);
            return ResponseEntity.ok(skillGap);
        } catch (IllegalArgumentException exception) {
            HttpStatus status = "Poste introuvable.".equals(exception.getMessage())
                    ? HttpStatus.NOT_FOUND
                    : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(Map.of("message", exception.getMessage()));
        }
    }

    @GetMapping("/postes/{id}/matching")
    public ResponseEntity<?> getMatching(Authentication authentication, @PathVariable String id) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentification requise."));
        }
        try {
            return ResponseEntity.ok(posteService.getMatching(authentication.getName(), id));
        } catch (IllegalArgumentException exception) {
            HttpStatus status = "Poste introuvable.".equals(exception.getMessage())
                    ? HttpStatus.NOT_FOUND : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(Map.of("message", exception.getMessage()));
        }
    }

    @GetMapping("/organization/skills")
    public Map<String, List<PosteService.SkillView>> getSkills() {

        return Map.of("skills", posteService.getSkills());
    }

    @GetMapping("/organization/postes")
    public Map<String, List<Poste>> getPostes(
            Authentication authentication) {

        return Map.of("postes",
                posteService.getPostes(authentication.getName()));
    }

    @GetMapping("/organisations/me/postes")
    public Page<Poste> getMyPostes(
            Authentication authentication,
            @PageableDefault(
                    size = 10,
                    sort = "datePublication",
                    direction = Sort.Direction.DESC)
            Pageable pageable) {

        return posteService.getPostes(
                authentication.getName(), pageable);
    }

    @GetMapping("/organisations/me/postes/{id}")
    public ResponseEntity<?> getMyPoste(
            Authentication authentication,
            @PathVariable String id) {

        try {
            return ResponseEntity.ok(
                    posteService.getPoste(authentication.getName(), id));

        } catch (PosteService.PosteAccessDeniedException exception) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", exception.getMessage()));

        } catch (IllegalArgumentException exception) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", exception.getMessage()));
        }
    }

    @PostMapping({"/postes", "/organization/postes"})
    public ResponseEntity<?> createPoste(
            Authentication authentication,
            @Valid @RequestBody PosteCreateDTO request) {

        boolean hasExtendedFields = request.typeContrat() != null || request.localisation() != null || request.teletravail() != null;
        return execute(() -> hasExtendedFields
                ? posteService.createPoste(authentication.getName(), request.titre(), request.description(),
                        request.typeContrat(), request.localisation(), Boolean.TRUE.equals(request.teletravail()), request.exigences())
                : posteService.createPoste(authentication.getName(), request.titre(), request.description(), request.exigences()),
                HttpStatus.CREATED);
    }

    // US-W26 : Endpoint pour modifier un poste de l'organisation connectée.
    @PutMapping("/organization/postes/{id}")
    public ResponseEntity<?> updatePoste(
            Authentication authentication,
            @PathVariable String id,
            @Valid @RequestBody PosteRequest request) {

        boolean hasExtendedFields = request.typeContrat() != null || request.localisation() != null || request.teletravail() != null;
        return execute(() -> hasExtendedFields
                ? posteService.updatePoste(authentication.getName(), id, request.titre(), request.description(),
                        request.typeContrat(), request.localisation(), Boolean.TRUE.equals(request.teletravail()), request.exigences())
                : posteService.updatePoste(authentication.getName(), id, request.titre(), request.description(), request.exigences()),
                HttpStatus.OK);
    }

    // US-W27 : Endpoint pour supprimer un poste de l'organisation connectée.
    @DeleteMapping("/organization/postes/{id}")
    public ResponseEntity<?> deletePoste(
            Authentication authentication,
            @PathVariable String id) {

        try {
            if (!posteService.deletePoste(authentication.getName(), id)) {

                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Poste introuvable."));
            }

            return ResponseEntity.noContent().build();
        } catch (PosteService.PosteAccessDeniedException exception) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", exception.getMessage()));
        } catch (IllegalArgumentException exception) {
            if ("Poste introuvable.".equals(exception.getMessage())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", exception.getMessage()));
            }
            return badRequest(exception);
        }
    }

    // Exécute une action sur un poste et renvoie le bon code HTTP en cas d'erreur.
    private ResponseEntity<?> execute(Supplier<Poste> action, HttpStatus successStatus) {
        try {
            return ResponseEntity.status(successStatus).body(action.get());
        } catch (PosteService.PosteAccessDeniedException exception) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", exception.getMessage()));
        } catch (IllegalArgumentException exception) {
            if ("Poste introuvable.".equals(exception.getMessage())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", exception.getMessage()));
            }
            return badRequest(exception);
        }
    }

    private ResponseEntity<Map<String, String>> badRequest(
            IllegalArgumentException exception) {

        return ResponseEntity.badRequest()
                .body(Map.of("message", exception.getMessage()));
    }

    public record PosteRequest(
            @NotBlank(message = "Le titre du poste est obligatoire.")
            String titre,
            String description,
            String typeContrat,
            String localisation,
            Boolean teletravail,
            List<PosteService.ExigenceRequest> exigences) {
        public PosteRequest(String titre, String description, List<PosteService.ExigenceRequest> exigences) {
            this(titre, description, null, null, null, exigences);
        }
    }
}
