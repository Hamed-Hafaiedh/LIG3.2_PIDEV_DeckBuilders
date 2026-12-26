package com.devondeck.devondeck.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Follow;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.Utilisateur;
import com.devondeck.devondeck.repository.FollowRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Service
public class FollowService {
    private final FollowRepository followRepository;
    private final UtilisateurRepository utilisateurRepository;

    public FollowService(FollowRepository followRepository, UtilisateurRepository utilisateurRepository) {
        this.followRepository = followRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    public Follow follow(String email, String organizationId) {
        Utilisateur follower = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable."));
        Organisation target = utilisateurRepository.findById(organizationId)
                .filter(Organisation.class::isInstance).map(Organisation.class::cast)
                .orElseThrow(() -> new IllegalArgumentException("Organisation introuvable."));
        if (follower.getId().equals(target.getId())) {
            throw new IllegalArgumentException("Vous ne pouvez pas vous suivre vous-même.");
        }
        if (followRepository.findByFollowerIdAndTargetOrganizationId(follower.getId(), target.getId()).isPresent()) {
            throw new IllegalArgumentException("Vous êtes déjà abonné à cette organisation.");
        }
        Follow follow = new Follow();
        follow.setFollowerId(follower.getId());
        follow.setFollowerRole(follower instanceof Developpeur ? "DEVELOPER"
                : follower instanceof Organisation ? "ORGANIZATION" : "OTHER");
        follow.setTargetOrganizationId(target.getId());
        follow.setDateSuivi(LocalDateTime.now());
        return followRepository.save(follow);
    }

    public void unfollow(String email, String organizationId) {
        Utilisateur follower = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable."));
        Follow follow = followRepository.findByFollowerIdAndTargetOrganizationId(
                follower.getId(), organizationId).orElseThrow(
                        () -> new IllegalArgumentException("Abonnement introuvable."));
        followRepository.delete(follow);
    }

    public List<Follow> followers(String organizationId) {
        return followRepository.findByTargetOrganizationId(organizationId);
    }

    public List<Follow> following(String email) {
        Utilisateur follower = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable."));
        return followRepository.findByFollowerId(follower.getId());
    }

    public long count(String organizationId) {
        return followRepository.countByTargetOrganizationId(organizationId);
    }

    public long developerCount(String organizationId) {
        return followRepository.findByTargetOrganizationId(organizationId).stream()
                .filter(follow -> "DEVELOPER".equals(follow.getFollowerRole()))
                .count();
    }
}
