package com.devondeck.devondeck.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.devondeck.devondeck.dto.PosteResumeDTO;
import com.devondeck.devondeck.dto.PosteDetailDTO;
import com.devondeck.devondeck.model.StatutExigence;
import com.devondeck.devondeck.service.PosteService;

@SpringBootTest
@AutoConfigureMockMvc
class PosteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PosteService posteService;

    @Test
    void listsPostsWithPaginationAndSearchParameters() throws Exception {
        PosteResumeDTO poste = new PosteResumeDTO(
                "poste-1", "Développeur Java", "API Spring",
                LocalDateTime.of(2026, 1, 10, 12, 0), List.of("Java"));
        when(posteService.search(eq("Java"), eq("Spring"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(poste)));

        mockMvc.perform(get("/postes")
                        .param("titre", "Java")
                        .param("competence", "Spring")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value("poste-1"))
                .andExpect(jsonPath("$.content[0].titre").value("Développeur Java"))
                .andExpect(jsonPath("$.size").value(1));
    }

    @Test
    void getsExistingPostDetail() throws Exception {
        PosteDetailDTO detail = new PosteDetailDTO(
                "poste-1",
                "Développeur Java",
                "API Spring",
                LocalDateTime.of(2026, 1, 10, 12, 0),
                List.of(new PosteDetailDTO.ExigenceDTO(
                        "skill-1", "Java", StatutExigence.OBLIGATOIRE, 80)));
        when(posteService.getDetail("poste-1")).thenReturn(Optional.of(detail));

        mockMvc.perform(get("/postes/poste-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("poste-1"))
                .andExpect(jsonPath("$.exigences[0].competence").value("Java"));
    }

    @Test
    void returnsNotFoundForUnknownPost() throws Exception {
        when(posteService.getDetail("unknown")).thenReturn(Optional.empty());

        mockMvc.perform(get("/postes/unknown"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Poste introuvable."));
    }
}
