package com.devondeck.devondeck.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devondeck.devondeck.service.FollowService;

@RestController
@RequestMapping("/follows")
public class FollowController {
    private final FollowService followService;

    public FollowController(FollowService followService) {
        this.followService = followService;
    }

    @PostMapping("/organizations/{organizationId}")
    public ResponseEntity<?> follow(Authentication authentication, @PathVariable String organizationId) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(followService.follow(authentication.getName(), organizationId));
        } catch (IllegalArgumentException exception) {
            return badRequest(exception);
        }
    }

    @DeleteMapping("/organizations/{organizationId}")
    public ResponseEntity<?> unfollow(Authentication authentication, @PathVariable String organizationId) {
        try {
            followService.unfollow(authentication.getName(), organizationId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException exception) {
            return badRequest(exception);
        }
    }

    @GetMapping("/organizations/{organizationId}/followers")
    public ResponseEntity<?> followers(@PathVariable String organizationId) {
        return ResponseEntity.ok(followService.followers(organizationId));
    }

    @GetMapping("/me/following")
    public ResponseEntity<?> following(Authentication authentication) {
        return ResponseEntity.ok(followService.following(authentication.getName()));
    }

    @GetMapping("/organizations/{organizationId}/count")
    public ResponseEntity<?> count(@PathVariable String organizationId) {
        return ResponseEntity.ok(Map.of("count", followService.count(organizationId)));
    }

    private ResponseEntity<Map<String, String>> badRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
    }
}
