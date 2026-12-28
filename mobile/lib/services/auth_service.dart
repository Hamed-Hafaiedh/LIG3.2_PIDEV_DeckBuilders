import '../models/user.dart';
import 'api_client.dart';

const mobileDeveloperOnlyMessage = 'Application réservée aux développeurs';

void ensureDeveloper(Utilisateur user) {
  if (user.role.toLowerCase() != 'developer') {
    throw const ApiException(mobileDeveloperOnlyMessage, statusCode: 403);
  }
}

class AuthService {
  final ApiClient api;

  AuthService({ApiClient? api}) : api = api ?? ApiClient();

  Future<void> registerDeveloper({
    required String nom,
    required String prenom,
    required String email,
    required String adresse,
    required String ville,
    required String password,
  }) async {
    await api.post('/auth/inscription/developpeur', {
      'nom': nom.trim(),
      'prenom': prenom.trim(),
      'email': email.trim(),
      'adresse': adresse.trim(),
      'ville': ville.trim(),
      'motDePasse': password,
    });
  }

  Future<Utilisateur> login(String email, String password) async {
    final data = await api.post('/auth/login', {
      'email': email.trim(),
      'password': password,
    }, mobileClient: true);

    final token = data['token']?.toString();
    final userData = data['user'];
    if (token == null || userData is! Map) {
      throw const ApiException('Réponse de connexion invalide.');
    }

    final user = Utilisateur.fromJson(Map<String, dynamic>.from(userData));
    try {
      ensureDeveloper(user);
    } on ApiException {
      await api.storage.deleteToken();
      rethrow;
    }

    await api.storage.saveToken(token);
    return user;
  }

  Future<Utilisateur> getCurrentUser() async {
    final data = await api.get('/auth/me', withToken: true);
    final user = Utilisateur.fromJson(data);
    try {
      ensureDeveloper(user);
    } on ApiException {
      await api.storage.deleteToken();
      rethrow;
    }
    return user;
  }

  Future<bool> hasToken() async {
    final token = await api.storage.getToken();
    return token != null && token.isNotEmpty;
  }

  Future<void> logout() {
    return api.storage.deleteToken();
  }
}
