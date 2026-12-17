package com.devondeck.devondeck.dto;

import java.util.List;

public record ProfilProfessionnelDTO(
        String biographie,
        List<String> langagesPrincipaux,
        List<String> competencesSupplementaires) {
}
