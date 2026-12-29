package com.devondeck.devondeck.config;

import java.util.List;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            TokenAuthenticationFilter tokenAuthenticationFilter) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/auth/login").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/candidatures/postes/*").hasAnyRole("DEVELOPER", "ORGANIZATION")
                        .requestMatchers("/candidatures/me").hasRole("DEVELOPER")
                        .requestMatchers(HttpMethod.POST, "/follows/**").hasAnyRole("DEVELOPER", "ORGANIZATION")
                        .requestMatchers(HttpMethod.DELETE, "/follows/**").hasAnyRole("DEVELOPER", "ORGANIZATION")
                        .requestMatchers("/follows/me/**").hasAnyRole("DEVELOPER", "ORGANIZATION")
                        .requestMatchers(HttpMethod.POST, "/publications").hasRole("ORGANIZATION")
                        .requestMatchers(HttpMethod.DELETE, "/publications/**").hasRole("ORGANIZATION")
                        .requestMatchers("/publications/me").hasRole("ORGANIZATION")
                        .requestMatchers("/organizations/dashboard").hasRole("ORGANIZATION")
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .requestMatchers("/developers/search").hasRole("ORGANIZATION")
                        .requestMatchers("/developpeurs/search").hasRole("ORGANIZATION")
                        .requestMatchers("/developers/talents").hasRole("ORGANIZATION")
                        .requestMatchers("/developpeurs/talents").hasRole("ORGANIZATION")
                        .requestMatchers("/developers/**").hasRole("DEVELOPER")
                        .requestMatchers("/developpeurs/**").hasRole("DEVELOPER")
                        .requestMatchers("/organization/**").hasRole("ORGANIZATION")
                        .requestMatchers("/organisations/**").hasRole("ORGANIZATION")
                        .requestMatchers(HttpMethod.POST, "/postes").hasRole("ORGANIZATION")

                        // DOD-228 : Matching reserve aux developpeurs.
                        .requestMatchers(HttpMethod.GET, "/postes/*/matching").hasRole("DEVELOPER")

                        .requestMatchers("/auth/me").authenticated()
                        .anyRequest().permitAll())
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint((request, response, authException) -> response
                                .sendError(HttpServletResponse.SC_UNAUTHORIZED, "Authentification requise.")))
                .addFilterBefore(tokenAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("http://localhost:*", "http://127.0.0.1:*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Client"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}