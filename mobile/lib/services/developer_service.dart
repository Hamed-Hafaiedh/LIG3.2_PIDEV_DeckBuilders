import '../models/competence.dart';
import '../models/developer_profile.dart';
import 'api_client.dart';

class DeveloperService {
  final ApiClient api;

  DeveloperService({ApiClient? api}) : api = api ?? ApiClient();

  /// Récupère le profil professionnel du développeur connecté (DOD-61).
  Future<DeveloperProfile> getMonProfil() async {
    final data = await api.get('/developpeurs/me/profil', withToken: true);
    return DeveloperProfile.fromJson(data);
  }

  /// Récupère le catalogue des compétences disponibles (DOD-62).
  Future<List<Competence>> getCatalogueCompetences() async {
    final data = await api.getList(
      '/developpeurs/competences',
      withToken: true,
    );
    return data
        .whereType<Map>()
        .map((item) => Competence.fromJson(Map<String, dynamic>.from(item)))
        .toList();
  }

  /// Met à jour la biographie, les langages et les compétences du profil (DOD-62).
  Future<DeveloperProfile> updateMonProfil({
    required String biographie,
    required List<String> langagesPrincipaux,
    required List<String> competencesSupplementaires,
  }) async {
    final data = await api.put('/developpeurs/me/profil', {
      'biographie': biographie.trim(),
      'langagesPrincipaux': langagesPrincipaux,
      'competencesSupplementaires': competencesSupplementaires,
    }, withToken: true);
    return DeveloperProfile.fromJson(data);
  }
}
