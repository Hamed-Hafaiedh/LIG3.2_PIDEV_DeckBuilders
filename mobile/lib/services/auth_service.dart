import '../models/user.dart';
import 'api_client.dart';

const mobileDeveloperOnlyMessage = 'Application réservée aux développeurs';

void ensureDeveloper(User user) {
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
    await api.post('/auth/register/developer', {
      'nom': nom.trim(),
      'prenom': prenom.trim(),
      'email': email.trim(),
      'adresse': adresse.trim(),
      'ville': ville.trim(),
      'password': password,
    });
  }

  Future<User> login(String email, String password) async {
    final data = await api.post('/auth/login', {
      'email': email.trim(),
      'password': password,
    });

    final token = data['token']?.toString();
    final userData = data['user'];
    if (token == null || userData is! Map) {
      throw const ApiException('Réponse de connexion invalide.');
    }

    final user = User.fromJson(Map<String, dynamic>.from(userData));
    try {
      ensureDeveloper(user);
    } on ApiException {
      await api.storage.deleteToken();
      rethrow;
    }

    await api.storage.saveToken(token);
    return user;
  }

  Future<User> getCurrentUser() async {
    final data = await api.get('/auth/me', withToken: true);
    final user = User.fromJson(data);
    try {
      ensureDeveloper(user);
    } on ApiException {
      await api.storage.deleteToken();
      rethrow;
    }
    return user;
  }

  /// Modifie le compte du développeur connecté (DOD-54).
  /// Le mot de passe n'est envoyé que si l'utilisateur en saisit un nouveau.
  Future<User> updateAccount({
    required String nom,
    required String prenom,
    required String email,
    String? motDePasse,
    required String adresse,
    required String ville,
  }) async {
    final body = <String, dynamic>{
      'nom': nom.trim(),
      'prenom': prenom.trim(),
      'email': email.trim().toLowerCase(),
      'adresse': adresse.trim(),
      'ville': ville.trim(),
    };

    if (motDePasse != null && motDePasse.isNotEmpty) {
      body['motDePasse'] = motDePasse;
    }

    final data = await api.put('/developpeurs/me', body, withToken: true);
    return User.fromJson(data);
  }

  Future<bool> hasToken() async {
    final token = await api.storage.getToken();
    return token != null && token.isNotEmpty;
  }

  Future<void> logout() {
    return api.storage.deleteToken();
  }
}
