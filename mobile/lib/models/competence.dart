/// Compétence du catalogue (langage, framework ou bibliothèque).
class Competence {
  final String id;
  final String nom;
  final String type;

  const Competence({required this.id, required this.nom, required this.type});

  bool get estLangage => type == 'LANGAGE';

  String get libelleType {
    switch (type) {
      case 'LANGAGE':
        return 'Langage';
      case 'FRAMEWORK':
        return 'Framework';
      case 'BIBLIOTHEQUE':
        return 'Bibliothèque';
      default:
        return type;
    }
  }

  factory Competence.fromJson(Map<String, dynamic> json) {
    return Competence(
      id: json['id']?.toString() ?? '',
      nom: json['nom']?.toString() ?? '',
      type: json['type']?.toString() ?? '',
    );
  }
}
