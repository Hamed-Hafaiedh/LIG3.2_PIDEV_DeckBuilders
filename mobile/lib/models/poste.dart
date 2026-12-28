class PosteResume {
  final String id;
  final String titre;
  final String description;
  final String? datePublication;
  final List<String> competences;
  final String? organisationId;
  final String? organisationNom;
  final String? typeContrat;
  final String? localisation;
  final bool teletravail;

  const PosteResume({
    required this.id,
    required this.titre,
    required this.description,
    this.datePublication,
    required this.competences,
    this.organisationId,
    this.organisationNom,
    this.typeContrat,
    this.localisation,
    required this.teletravail,
  });

  factory PosteResume.fromJson(Map<String, dynamic> json) {
    final rawCompetences = json['competences'] as List<dynamic>? ?? const [];
    return PosteResume(
      id: json['id']?.toString() ?? '',
      titre: json['titre']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      datePublication: json['datePublication']?.toString(),
      competences: rawCompetences
          .where((e) => e != null)
          .map((e) => e.toString())
          .toList(),
      organisationId: json['organisationId']?.toString(),
      organisationNom: json['organisationNom']?.toString(),
      typeContrat: json['typeContrat']?.toString(),
      localisation: json['localisation']?.toString(),
      teletravail: json['teletravail'] == true,
    );
  }
}

class Exigence {
  final String competenceId;
  final String competence;
  final String statut;
  final int poids;

  const Exigence({
    required this.competenceId,
    required this.competence,
    required this.statut,
    required this.poids,
  });

  bool get isObligatoire => statut.toUpperCase() == 'OBLIGATOIRE';

  factory Exigence.fromJson(Map<String, dynamic> json) {
    return Exigence(
      competenceId: json['competenceId']?.toString() ?? '',
      competence: json['competence']?.toString() ?? 'Compétence',
      statut: json['statut']?.toString() ?? 'SOUHAITEE',
      poids: (json['poids'] as num?)?.toInt() ?? 1,
    );
  }
}

class PosteDetail {
  final String id;
  final String titre;
  final String description;
  final String? datePublication;
  final String? organisationId;
  final String? organisationNom;
  final String? typeContrat;
  final String? localisation;
  final bool teletravail;
  final List<Exigence> exigences;

  const PosteDetail({
    required this.id,
    required this.titre,
    required this.description,
    this.datePublication,
    this.organisationId,
    this.organisationNom,
    this.typeContrat,
    this.localisation,
    required this.teletravail,
    required this.exigences,
  });

  factory PosteDetail.fromJson(Map<String, dynamic> json) {
    final rawExigences = json['exigences'] as List<dynamic>? ?? const [];
    return PosteDetail(
      id: json['id']?.toString() ?? '',
      titre: json['titre']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      datePublication: json['datePublication']?.toString(),
      organisationId: json['organisationId']?.toString(),
      organisationNom: json['organisationNom']?.toString(),
      typeContrat: json['typeContrat']?.toString(),
      localisation: json['localisation']?.toString(),
      teletravail: json['teletravail'] == true,
      exigences: rawExigences
          .whereType()
          .map((e) => Exigence.fromJson(Map<String, dynamic>.from(e)))
          .toList(),
    );
  }
}