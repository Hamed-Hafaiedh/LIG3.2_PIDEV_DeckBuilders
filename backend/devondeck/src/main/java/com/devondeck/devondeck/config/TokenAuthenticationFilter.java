package com.devondeck.devondeck.config;

import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.devondeck.devondeck.model.Developpeur;
import com.devondeck.devondeck.model.Organisation;
import com.devondeck.devondeck.model.StatutCompte;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.UtilisateurRepository;

@Component
public class TokenAuthenticationFilter extends OncePerRequestFilter {

    private final TokenService tokenService;
    private final UtilisateurRepository utilisateurRepository;
    private final AdministrateurRepository administrateurRepository;

    public TokenAuthenticationFilter(
            TokenService tokenService,
            UtilisateurRepository utilisateurRepository,
            AdministrateurRepository administrateurRepository) {

        this.tokenService = tokenService;
        this.utilisateurRepository = utilisateurRepository;
        this.administrateurRepository = administrateurRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authorization = request.getHeader("Authorization");

        if (authorization != null && authorization.startsWith("Bearer ")) {

            tokenService.parse(authorization.substring(7).trim())
                    .filter(this::isValidAccount)
                    .ifPresent(claims -> {

                        var authorities = List.of(
                                new SimpleGrantedAuthority(
                                        "ROLE_" + claims.role()
                                                .toUpperCase(Locale.ROOT)));

                        var authentication =
                                new UsernamePasswordAuthenticationToken(
                                        claims.email(), null, authorities);

                        SecurityContextHolder.getContext()
                                .setAuthentication(authentication);
                    });
        }

        filterChain.doFilter(request, response);
    }

    private boolean isValidAccount(TokenService.TokenClaims claims) {

        String role = claims.role().toLowerCase(Locale.ROOT);

        if ("admin".equals(role)) {
            return administrateurRepository.findById(claims.userId())
                    .filter(admin ->
                            Objects.equals(admin.getEmail(), claims.email())
                            && admin.getStatut() == StatutCompte.ACTIF)
                    .isPresent();
        }

        if ("organization".equals(role)) {
            return utilisateurRepository.findById(claims.userId())
                    .filter(user ->
                            user instanceof Organisation
                            && Objects.equals(user.getEmail(), claims.email())
                            && user.getStatut() == StatutCompte.ACTIF)
                    .isPresent();
        }

        if ("developer".equals(role)) {
            return utilisateurRepository.findById(claims.userId())
                    .filter(user ->
                            user instanceof Developpeur
                            && Objects.equals(user.getEmail(), claims.email())
                            && user.getStatut() == StatutCompte.ACTIF)
                    .isPresent();
        }

        return false;
    }
}