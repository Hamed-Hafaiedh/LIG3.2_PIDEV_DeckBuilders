package com.devondeck.devondeck.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import com.devondeck.devondeck.dto.PosteResumeDTO;
import com.devondeck.devondeck.dto.PosteDetailDTO;
import com.devondeck.devondeck.model.Competence;
import com.devondeck.devondeck.model.ExigenceCompetence;
import com.devondeck.devondeck.model.Poste;
import com.devondeck.devondeck.repository.PosteRepository;

@Service
public class PosteService {

    private final MongoTemplate mongoTemplate;
    private final PosteRepository posteRepository;

    public PosteService(MongoTemplate mongoTemplate, PosteRepository posteRepository) {
        this.mongoTemplate = mongoTemplate;
        this.posteRepository = posteRepository;
    }

    public Optional<PosteDetailDTO> getDetail(String id) {
        return posteRepository.findById(id).map(this::toDetail);
    }

    private PosteDetailDTO toDetail(Poste poste) {
        List<PosteDetailDTO.ExigenceDTO> exigences = poste.getExigences() == null
                ? List.of()
                : poste.getExigences().stream()
                        .map(exigence -> {
                            Competence competence = exigence.getCompetenceId() == null
                                    ? null
                                    : mongoTemplate.findById(exigence.getCompetenceId(), Competence.class);
                            return new PosteDetailDTO.ExigenceDTO(
                                    exigence.getCompetenceId(),
                                    competence == null ? null : competence.getNom(),
                                    exigence.getStatut(),
                                    exigence.getPoids());
                        })
                        .toList();

        return new PosteDetailDTO(
                poste.getId(),
                poste.getTitre(),
                poste.getDescription(),
                poste.getDatePublication(),
                exigences);
    }

    public Page<PosteResumeDTO> search(String titre, String competence, Pageable pageable) {
        Criteria criteria = new Criteria();
        List<Criteria> criteriaList = new ArrayList<>();

        if (titre != null && !titre.isBlank()) {
            criteriaList.add(Criteria.where("titre").regex(Pattern.quote(titre.trim()), "i"));
        }
        if (competence != null && !competence.isBlank()) {
            Query competenceQuery = Query.query(
                    Criteria.where("nom").regex(Pattern.quote(competence.trim()), "i"));
            List<String> competenceIds = mongoTemplate.find(competenceQuery, Competence.class).stream()
                    .map(Competence::getId)
                    .filter(java.util.Objects::nonNull)
                    .toList();
            if (competenceIds.isEmpty()) {
                return Page.empty(pageable);
            }
            criteriaList.add(Criteria.where("exigences.competenceId").in(competenceIds));
        }

        if (!criteriaList.isEmpty()) {
            criteria = new Criteria().andOperator(criteriaList.toArray(new Criteria[0]));
        }

        Query countQuery = Query.query(criteria);
        long total = mongoTemplate.count(countQuery, Poste.class);

        Query query = Query.query(criteria).with(pageable);
        List<Poste> postes = mongoTemplate.find(query, Poste.class);
        List<PosteResumeDTO> dtos = postes.stream().map(this::toResume).toList();
        return new PageImpl<>(dtos, pageable, total);
    }

    private PosteResumeDTO toResume(Poste poste) {
        List<String> competenceIds = poste.getExigences() == null
                ? List.of()
                : poste.getExigences().stream()
                        .map(ExigenceCompetence::getCompetenceId)
                        .filter(java.util.Objects::nonNull)
                        .toList();

        List<String> competences = List.of();
        if (!competenceIds.isEmpty()) {
            Query query = Query.query(Criteria.where("id").in(competenceIds));
            competences = mongoTemplate.find(query, Competence.class).stream()
                    .map(Competence::getNom)
                    .filter(java.util.Objects::nonNull)
                    .toList();
        }

        return new PosteResumeDTO(
                poste.getId(),
                poste.getTitre(),
                poste.getDescription(),
                poste.getDatePublication(),
                competences);
    }
}
