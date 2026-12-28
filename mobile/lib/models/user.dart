class Utilisateur {
  final String id;
  final String email;
  final String role;
  final String? nom;
  final String? prenom;
  final String? adresse;
  final String? ville;

  const Utilisateur({
    required this.id,
    required this.email,
    required this.role,
    this.nom,
    this.prenom,
    this.adresse,
    this.ville,
  });

  factory Utilisateur.fromJson(Map<String, dynamic> json) {
    return Utilisateur(
      id: json['id']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      role: json['role']?.toString() ?? '',
      nom: json['nom']?.toString(),
      prenom: json['prenom']?.toString(),
      adresse: json['adresse']?.toString(),
      ville: json['ville']?.toString(),
    );
  }

  String get displayName {
    final name = '${prenom ?? ''} ${nom ?? ''}'.trim();
    return name.isEmpty ? email : name;
  }
}

/// Compatibilité temporaire avec les anciens tests mobiles.
@Deprecated('Utilisez Utilisateur.')
typedef User = Utilisateur;
