/// Profil professionnel du développeur renvoyé par le backend.
class DeveloperProfile {
  final String biographie;
  final List<String> langagesPrincipaux;
  final List<String> competencesSupplementaires;

  const DeveloperProfile({
    required this.biographie,
    required this.langagesPrincipaux,
    required this.competencesSupplementaires,
  });

  factory DeveloperProfile.fromJson(Map<String, dynamic> json) {
    return DeveloperProfile(
      biographie: json['biographie']?.toString() ?? '',
      langagesPrincipaux: _readStringList(json['langagesPrincipaux']),
      competencesSupplementaires: _readStringList(
        json['competencesSupplementaires'],
      ),
    );
  }

  static List<String> _readStringList(dynamic value) {
    if (value is List) {
      return value.map((item) => item.toString()).toList();
    }
    return [];
  }
}
