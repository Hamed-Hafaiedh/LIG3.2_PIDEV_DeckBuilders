package com.devondeck.devondeck.controller;

import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.service.AdminService;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public Map<String, List<AdminService.UserView>> getUsers() {
        return Map.of("users", adminService.getUsers());
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(
            @PathVariable String id,
            @Valid @RequestBody StatusRequest request) {
        AdminService.UserView user = adminService.updateUserStatus(id, request.active());
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Utilisateur introuvable."));
        }
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (!adminService.deleteUser(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Utilisateur introuvable."));
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/skills")
    public Map<String, List<AdminService.SkillView>> getSkills() {
        return Map.of("skills", adminService.getSkills());
    }

    @PostMapping("/skills")
    public ResponseEntity<AdminService.SkillView> createSkill(@Valid @RequestBody CreateSkillRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createSkill(request.name()));
    }

    @DeleteMapping("/skills/{id}")
    public ResponseEntity<?> deleteSkill(@PathVariable String id) {
        if (!adminService.deleteSkill(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Compétence introuvable."));
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/posts")
    public Map<String, List<AdminService.PostView>> getPosts() {
        return Map.of("posts", adminService.getPosts());
    }

    @DeleteMapping("/posts/{id}")
    public ResponseEntity<?> deletePost(@PathVariable String id) {
        if (!adminService.deletePost(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Poste introuvable."));
        }
        return ResponseEntity.noContent().build();
    }
    public record StatusRequest(@NotNull Boolean active) {
    }

    public record CreateSkillRequest(@NotBlank String name) {
    }
}