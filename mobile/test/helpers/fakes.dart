import 'package:mobile/services/auth_storage.dart';

/// Stockage en mémoire pour les tests (remplace le stockage sécurisé du téléphone).
class InMemoryAuthStorage extends AuthStorage {
  String? token;

  @override
  Future<void> saveToken(String token) async {
    this.token = token;
  }

  @override
  Future<String?> getToken() async => token;

  @override
  Future<void> deleteToken() async {
    token = null;
  }
}
