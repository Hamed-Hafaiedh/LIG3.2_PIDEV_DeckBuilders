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
}
