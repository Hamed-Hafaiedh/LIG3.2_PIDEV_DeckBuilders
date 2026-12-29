// Modèles essentiels de la partie développeur mobile.

String _string(dynamic value) => value?.toString() ?? '';

String? _nullableString(dynamic value) => value?.toString();

int _int(dynamic value, [int fallback = 0]) {
  if (value is num) return value.toInt();
  return int.tryParse(_string(value)) ?? fallback;
}

bool _bool(dynamic value) => value is bool ? value : _string(value) == 'true';

DateTime? _date(dynamic value) => DateTime.tryParse(_string(value));

List<String> _strings(dynamic value) => value is List
    ? value.where((item) => item != null).map(_string).toList()
    : const [];

List<T> _objects<T>(dynamic value, T Function(Map<String, dynamic>) parser) =>
    value is List
    ? value
          .whereType<Map>()
          .map((item) => parser(Map<String, dynamic>.from(item)))
          .toList()
    : const [];

class Competence {
  final String id;
  final String nom;
  final String type;

  const Competence({required this.id, required this.nom, required this.type});

  factory Competence.fromJson(Map<String, dynamic> json) => Competence(
    id: _string(json['id']),
    nom: _string(json['nom']),
    type: _string(json['type']),
  );
}

/// ProfilProfessionnel lié à un développeur.
class ProfilProfessionnel {
  final String? id;
  final String? developerId;
  final String? nom;
  final String? prenom;
  final String? email;
  final String? adresse;
  final String? ville;
  final String? biographie;
  final List<String> langagesPrincipaux;
  final List<String> competencesSupplementaires;

  const ProfilProfessionnel({
    this.id,
    this.developerId,
    this.nom,
    this.prenom,
    this.email,
    this.adresse,
    this.ville,
    this.biographie,
    this.langagesPrincipaux = const [],
    this.competencesSupplementaires = const [],
  });

  factory ProfilProfessionnel.fromJson(Map<String, dynamic> json) =>
      ProfilProfessionnel(
        id: _nullableString(json['id']),
        developerId: _nullableString(json['developpeurId']),
        nom: _nullableString(json['nom']),
        prenom: _nullableString(json['prenom']),
        email: _nullableString(json['email']),
        adresse: _nullableString(json['adresse']),
        ville: _nullableString(json['ville']),
        biographie: _nullableString(json['biographie'] ?? json['bio']),
        langagesPrincipaux: _strings(json['langagesPrincipaux']),
        competencesSupplementaires: _strings(
          json['competencesSupplementaires'],
        ),
      );

  String? get biography => biographie;
  List<String> get languages => langagesPrincipaux;
  List<String> get skills => competencesSupplementaires;
}

/// Résumé renvoyé par GET /postes.
class Poste {
  final String id;
  final String titre;
  final String description;
  final DateTime? datePublication;
  final List<String> competences;
  final String? organisationId;
  final String? organisationNom;
  final String? localisation;
  final String? typeContrat;
  final bool teletravail;
  final List<ExigenceCompetence> exigences;

  const Poste({
    required this.id,
    required this.titre,
    required this.description,
    this.datePublication,
    this.competences = const [],
    this.organisationId,
    this.organisationNom,
    this.localisation,
    this.typeContrat,
    this.teletravail = false,
    this.exigences = const [],
  });

  factory Poste.fromJson(Map<String, dynamic> json) => Poste(
    id: _string(json['id']),
    titre: _string(json['titre']),
    description: _string(json['description']),
    datePublication: _date(json['datePublication']),
    competences: _strings(json['competences']),
    organisationId: _nullableString(json['organisationId']),
    organisationNom: _nullableString(json['organisationNom']),
    localisation: _nullableString(json['localisation']),
    typeContrat: _nullableString(json['typeContrat']),
    teletravail: _bool(json['teletravail']),
    exigences: _objects(json['exigences'], ExigenceCompetence.fromJson),
  );

  String get title => titre;
  DateTime? get publishedAt => datePublication;
  List<String> get skills => competences;
  String? get organisation => organisationNom;
  String? get location => localisation;
  String? get contractType => typeContrat;
  bool get remote => teletravail;
}

class ExigenceCompetence {
  final String competenceId;
  final String competence;
  final String statut;
  final int poids;

  const ExigenceCompetence({
    this.competenceId = '',
    this.competence = '',
    this.statut = '',
    this.poids = 1,
  });

  factory ExigenceCompetence.fromJson(Map<String, dynamic> json) =>
      ExigenceCompetence(
        competenceId: _string(json['competenceId']),
        competence: _string(json['competence']),
        statut: _string(json['statut']),
        poids: _int(json['poids'], 1),
      );

  String get name => competence;
  String get status => statut;
  int get weight => poids;
}

class ResultatMatching {
  final int pourcentage;
  final DateTime? dateCalcul;
  final List<DetailCompetence> detailParCompetence;

  const ResultatMatching(
    this.pourcentage,
    this.detailParCompetence, {
    this.dateCalcul,
  });

  factory ResultatMatching.fromJson(Map<String, dynamic> json) =>
      ResultatMatching(
        _int(json['pourcentage']),
        _objects(json['details'], DetailCompetence.fromJson),
        dateCalcul: _date(json['dateCalcul']),
      );

  int get percentage => pourcentage;
  DateTime? get calculatedAt => dateCalcul;
  List<DetailCompetence> get details => detailParCompetence;
}

class DetailCompetence {
  final String competence;
  final bool possede;
  final String statut;
  final int poids;

  const DetailCompetence(
    this.competence,
    this.possede, {
    this.statut = '',
    this.poids = 1,
  });

  factory DetailCompetence.fromJson(Map<String, dynamic> json) =>
      DetailCompetence(
        _string(json['competence']),
        _bool(json['acquise'] ?? json['possede']),
        statut: _string(json['statut']),
        poids: _int(json['poids'], 1),
      );

  String get name => competence;
  bool get matched => possede;
  String get status => statut;
  int get weight => poids;
}

class SkillGap {
  final String posteId;
  final int requirementCount;
  final int ownedSkillCount;
  final int percentage;
  final List<ExigenceCompetence> matchingSkills;
  final List<ExigenceCompetence> missingSkills;

  const SkillGap({
    this.posteId = '',
    this.requirementCount = 0,
    this.ownedSkillCount = 0,
    this.percentage = 0,
    this.matchingSkills = const [],
    this.missingSkills = const [],
  });

  factory SkillGap.fromJson(Map<String, dynamic> json) => SkillGap(
    posteId: _string(json['posteId']),
    requirementCount: _int(json['nombreExigences']),
    ownedSkillCount: _int(json['nombreCompetencesPossedees']),
    percentage: _int(json['pourcentageCorrespondance']),
    matchingSkills: _objects(
      json['competencesCorrespondantes'],
      ExigenceCompetence.fromJson,
    ),
    missingSkills: _objects(
      json['competencesManquantes'],
      ExigenceCompetence.fromJson,
    ),
  );

  List<String> get missing =>
      missingSkills.map((item) => item.competence).toList();
  int get newScore => percentage;
}

class Candidature {
  final String id;
  final String posteId;
  final String statut;
  final String dateCandidature;

  const Candidature(
    this.posteId,
    this.statut,
    this.dateCandidature, {
    this.id = '',
  });

  factory Candidature.fromJson(Map<String, dynamic> json) => Candidature(
    _string(json['posteId']),
    _string(json['statut']),
    _string(json['dateCandidature']),
    id: _string(json['id']),
  );

  String get status => statut;
  String get date => dateCandidature;
}

class PagePostes {
  final List<Poste> postes;
  final bool hasNext;
  final int totalPages;

  const PagePostes({
    required this.postes,
    required this.hasNext,
    this.totalPages = 0,
  });

  factory PagePostes.fromJson(Map<String, dynamic> json) {
    final postes = _objects(json['content'], Poste.fromJson);
    return PagePostes(
      postes: postes,
      hasNext: json['last'] == false,
      totalPages: _int(json['totalPages']),
    );
  }

  List<Poste> get jobs => postes;
}
