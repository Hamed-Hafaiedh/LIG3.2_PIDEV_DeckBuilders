class MatchingResult {
  final int pourcentage;
  final DateTime? dateCalcul;
  final bool profilComplet;
  final String message;
  final List<MatchingCompetence> details;

  const MatchingResult({
    required this.pourcentage,
    required this.dateCalcul,
    required this.profilComplet,
    required this.message,
    required this.details,
  });

  factory MatchingResult.fromJson(Map<String, dynamic> json) {
    return MatchingResult(
      pourcentage: (json['pourcentage'] as num?)?.toInt() ?? 0,
      dateCalcul: DateTime.tryParse(
        json['dateCalcul']?.toString() ?? '',
      ),
      profilComplet: json['profilComplet'] == true,
      message: json['message']?.toString() ?? '',
      details: (json['details'] as List? ?? [])
          .map(
            (item) => MatchingCompetence.fromJson(
              Map<String, dynamic>.from(item as Map),
            ),
          )
          .toList(),
    );
  }
}

class MatchingCompetence {
  final String competenceId;
  final String competence;
  final String statut;
  final int poids;
  final bool acquise;

  const MatchingCompetence({
    required this.competenceId,
    required this.competence,
    required this.statut,
    required this.poids,
    required this.acquise,
  });

  factory MatchingCompetence.fromJson(Map<String, dynamic> json) {
    return MatchingCompetence(
      competenceId: json['competenceId']?.toString() ?? '',
      competence: json['competence']?.toString() ?? 'Compétence inconnue',
      statut: json['statut']?.toString() ?? '',
      poids: (json['poids'] as num?)?.toInt() ?? 1,
      acquise: json['acquise'] == true,
    );
  }
}