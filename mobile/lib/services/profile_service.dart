import 'api_client.dart';

class ProfileService {
  final ApiClient api;

  ProfileService({ApiClient? api}) : api = api ?? ApiClient();

  Future<String> getBiographie() async {
    final data = await api.get('/developpeurs/me/profil', withToken: true);
    return data['biographie']?.toString() ?? '';
  }

  Future<String> updateBiographie(String biographie) async {
    final data = await api.put(
      '/developpeurs/me/profil',
      {'biographie': biographie},
      withToken: true,
    );
    return data['biographie']?.toString() ?? biographie;
  }
}