class SkillGapItem {
  final String competenceId;
  final String competence;
  final String statut;
  final int poids;

  const SkillGapItem({
    required this.competenceId,
    required this.competence,
    required this.statut,
    required this.poids,
  });

  bool get isObligatoire => statut.toUpperCase() == 'OBLIGATOIRE';

  factory SkillGapItem.fromJson(Map<String, dynamic> json) {
    return SkillGapItem(
      competenceId: json['competenceId']?.toString() ?? '',
      competence: json['competence']?.toString() ?? 'Compétence',
      statut: json['statut']?.toString() ?? 'SOUHAITEE',
      poids: (json['poids'] as num?)?.toInt() ?? 1,
    );
  }
}

class SkillGap {
  final String posteId;
  final int nombreExigences;
  final int nombreCompetencesPossedees;
  final int pourcentageCorrespondance;
  final List<SkillGapItem> competencesCorrespondantes;
  final List<SkillGapItem> competencesManquantes;

  const SkillGap({
    required this.posteId,
    required this.nombreExigences,
    required this.nombreCompetencesPossedees,
    required this.pourcentageCorrespondance,
    required this.competencesCorrespondantes,
    required this.competencesManquantes,
  });

  factory SkillGap.fromJson(Map<String, dynamic> json) {
    final matched =
        json['competencesCorrespondantes'] as List<dynamic>? ?? const [];
    final missing =
        json['competencesManquantes'] as List<dynamic>? ?? const [];
    return SkillGap(
      posteId: json['posteId']?.toString() ?? '',
      nombreExigences: (json['nombreExigences'] as num?)?.toInt() ?? 0,
      nombreCompetencesPossedees:
          (json['nombreCompetencesPossedees'] as num?)?.toInt() ?? 0,
      pourcentageCorrespondance:
          (json['pourcentageCorrespondance'] as num?)?.toInt() ?? 0,
      competencesCorrespondantes: matched
          .whereType()
          .map((e) => SkillGapItem.fromJson(Map<String, dynamic>.from(e)))
          .toList(),
      competencesManquantes: missing
          .whereType()
          .map((e) => SkillGapItem.fromJson(Map<String, dynamic>.from(e)))
          .toList(),
    );
  }
}