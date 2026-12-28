import '../models/developer_models.dart';
import 'api_client.dart';

class DeveloperService {
  final ApiClient api;

  DeveloperService({ApiClient? api}) : api = api ?? ApiClient();

  Future<Map<String, dynamic>> updateAccount({
    required String nom,
    required String prenom,
    required String adresse,
    required String ville,
  }) {
    return api.put('/developpeurs/me', {
      'nom': nom.trim(),
      'prenom': prenom.trim(),
      'adresse': adresse.trim(),
      'ville': ville.trim(),
    }, withToken: true);
  }

  Future<ProfilProfessionnel> getProfile() async {
    final data = await api.get(
      '/developpeurs/me/profil-complet',
      withToken: true,
    );
    return ProfilProfessionnel.fromJson(data);
  }

  Future<Map<String, dynamic>> createProfile() {
    return api.post('/developpeurs/me/profil', {}, withToken: true);
  }

  Future<ProfilProfessionnel> updateProfile({
    String? bio,
    required List<String> languages,
    required List<String> skills,
    String? nom,
    String? prenom,
    String? adresse,
    String? ville,
  }) async {
    if (languages.length > 5) {
      throw const ApiException(
        'Vous pouvez sélectionner au maximum 5 langages.',
      );
    }
    final data = await api.put('/developpeurs/me/profil', {
      'nom': ?nom?.trim(),
      'prenom': ?prenom?.trim(),
      'adresse': ?adresse?.trim(),
      'ville': ?ville?.trim(),
      'biographie': ?bio?.trim(),
      'langagesPrincipaux': languages,
      'competencesSupplementaires': skills,
    }, withToken: true);
    return ProfilProfessionnel.fromJson(data);
  }

  Future<ProfilProfessionnel> updateLanguages(List<String> languages) async {
    if (languages.length > 5) {
      throw const ApiException(
        'Vous pouvez sélectionner au maximum 5 langages.',
      );
    }
    final data = await api.put('/developpeurs/me/profil/langages', {
      'competences': languages,
    }, withToken: true);
    return ProfilProfessionnel.fromJson(data);
  }

  Future<ProfilProfessionnel> updateSkills(List<String> skills) async {
    final data = await api.put('/developpeurs/me/profil/competences', {
      'competences': skills,
    }, withToken: true);
    return ProfilProfessionnel.fromJson(data);
  }

  Future<ProfilProfessionnel> updateBiography(String biography) async {
    if (biography.length > 600) {
      throw const ApiException(
        'La biographie ne doit pas dépasser 600 caractères.',
      );
    }
    final data = await api.put('/developpeurs/me/profil/biographie', {
      'biographie': biography.trim(),
    }, withToken: true);
    return ProfilProfessionnel.fromJson(data);
  }

  Future<List<Competence>> getCompetences({String? type}) async {
    final suffix = type == null ? '' : '?type=$type';
    final data = await api.getData(
      '/developpeurs/competences$suffix',
      withToken: true,
    );
    if (data is! List) return [];
    return data
        .whereType<Map>()
        .map((item) => Competence.fromJson(Map<String, dynamic>.from(item)))
        .toList();
  }

  Future<PagePostes> getJobs({
    int page = 0,
    String search = '',
    String competence = '',
  }) async {
    final query = <String, String>{'page': '$page', 'size': '10'};
    if (search.trim().isNotEmpty) query['titre'] = search.trim();
    if (competence.trim().isNotEmpty) query['competence'] = competence.trim();
    final path = Uri(path: '/postes', queryParameters: query).toString();
    final data = await api.getData(path, withToken: true);
    if (data is! Map) {
      return const PagePostes(postes: [], hasNext: false);
    }
    return PagePostes.fromJson(Map<String, dynamic>.from(data));
  }

  Future<Poste> getJob(String id) async {
    final data = await api.get('/postes/$id', withToken: true);
    return Poste.fromJson(data);
  }

  Future<ResultatMatching> getMatching(String id) async {
    final data = await api.get('/postes/$id/matching', withToken: true);
    return ResultatMatching.fromJson(data);
  }

  Future<SkillGap> getSkillGap(String id) async {
    final data = await api.get('/postes/$id/skill-gap', withToken: true);
    return SkillGap.fromJson(data);
  }

  Future<Candidature> apply(String id) async {
    final data = await api.post(
      '/postes/$id/candidatures',
      {},
      withToken: true,
    );
    return Candidature.fromJson(data);
  }

  Future<Candidature?> getApplicationStatus(String id) async {
    try {
      final data = await api.get(
        '/candidatures/postes/$id/statut',
        withToken: true,
      );
      return Candidature.fromJson(data);
    } on ApiException catch (error) {
      if (error.statusCode == 404) return null;
      rethrow;
    }
  }

  Future<List<Candidature>> getApplications() async {
    final data = await api.getData(
      '/developpeurs/me/candidatures',
      withToken: true,
    );
    final items = data is List ? data : (data is Map ? data['content'] : null);
    if (items is! List) return [];
    return items
        .whereType<Map>()
        .map((item) => Candidature.fromJson(Map<String, dynamic>.from(item)))
        .toList();
  }
}
