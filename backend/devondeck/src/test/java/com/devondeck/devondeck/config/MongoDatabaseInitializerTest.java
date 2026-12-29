package com.devondeck.devondeck.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.TypeCompetence;
import com.devondeck.devondeck.repository.AdministrateurRepository;
import com.devondeck.devondeck.repository.CompetenceRepository;
import com.devondeck.devondeck.repository.PosteRepository;

class MongoDatabaseInitializerTest {

    @Test
    void assignsTypesToKnownLegacyCompetences() {
        CompetenceRepository competenceRepository = mock(CompetenceRepository.class);
        Competence javascript = competence("js");
        Competence react = competence("React");
        Competence java = competence("java");

        when(competenceRepository.findAll())
                .thenReturn(List.of(javascript, react, java));

        MongoDatabaseInitializer initializer = new MongoDatabaseInitializer(
                mock(AdministrateurRepository.class),
                competenceRepository,
                mock(PosteRepository.class),
                mock(PasswordEncoder.class),
                "",
                "");

        initializer.initialize();

        assertEquals(TypeCompetence.LANGAGE, javascript.getType());
        assertEquals(TypeCompetence.BIBLIOTHEQUE, react.getType());
        assertEquals(TypeCompetence.LANGAGE, java.getType());
    }

    private Competence competence(String name) {
        Competence competence = new Competence();
        competence.setNom(name);
        return competence;
    }
}