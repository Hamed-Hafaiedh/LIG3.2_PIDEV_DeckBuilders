import 'package:flutter_test/flutter_test.dart';

import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/developer_service.dart';

class RecordingApiClient extends ApiClient {
  String? lastMethod;
  String? lastPath;
  Map<String, dynamic>? lastBody;
  bool? lastWithToken;
  Map<String, dynamic> response = {};
  dynamic dataResponse = const [];

  @override
  Future<Map<String, dynamic>> put(
    String path,
    Map<String, dynamic> body, {
    bool withToken = false,
  }) async {
    lastMethod = 'PUT';
    lastPath = path;
    lastBody = body;
    lastWithToken = withToken;
    return response;
  }

  @override
  Future<Map<String, dynamic>> post(
    String path,
    Map<String, dynamic> body, {
    bool withToken = false,
    bool mobileClient = false,
  }) async {
    lastMethod = 'POST';
    lastPath = path;
    lastBody = body;
    lastWithToken = withToken;
    return response;
  }

  @override
  Future<dynamic> getData(String path, {bool withToken = false}) async {
    lastMethod = 'GET';
    lastPath = path;
    lastWithToken = withToken;
    return dataResponse;
  }
}

void main() {
  test('met à jour le profil sur le bon endpoint', () async {
    final api = RecordingApiClient();
    api.response = {
      'nom': 'Dupont',
      'prenom': 'Dev',
      'langagesPrincipaux': ['Dart'],
    };

    await DeveloperService(api: api).updateAccount(
      nom: ' Dupont ',
      prenom: ' Dev ',
      adresse: ' Rue 1 ',
      ville: ' Tunis ',
    );

    expect(api.lastMethod, 'PUT');
    expect(api.lastPath, '/developpeurs/me/profil');
    expect(api.lastWithToken, isTrue);
    expect(api.lastBody, {
      'nom': 'Dupont',
      'prenom': 'Dev',
      'adresse': 'Rue 1',
      'ville': 'Tunis',
    });
  });

  test('refuse plus de cinq langages', () async {
    final service = DeveloperService(api: RecordingApiClient());

    await expectLater(
      service.updateProfile(
        languages: const ['Dart', 'Java', 'Python', 'Go', 'Kotlin', 'Rust'],
        skills: const [],
      ),
      throwsA(isA<ApiException>()),
    );
  });

  test('dépose une candidature sur le bon endpoint', () async {
    final api = RecordingApiClient();
    api.response = {
      'posteId': 'poste-1',
      'statut': 'EN_ATTENTE',
      'dateCandidature': '2026-12-28',
    };

    final candidature = await DeveloperService(api: api).apply('poste-1');

    expect(api.lastMethod, 'POST');
    expect(api.lastPath, '/candidatures/postes/poste-1');
    expect(api.lastWithToken, isTrue);
    expect(candidature.posteId, 'poste-1');
    expect(candidature.status, 'EN_ATTENTE');
  });

  test('récupère mes candidatures sur le bon endpoint', () async {
    final api = RecordingApiClient();
    api.dataResponse = {
      'content': [
        {
          'posteId': 'poste-1',
          'statut': 'ACCEPTEE',
          'dateCandidature': '2026-12-28',
        },
      ],
    };

    final candidatures = await DeveloperService(api: api).getApplications();

    expect(api.lastMethod, 'GET');
    expect(api.lastPath, '/candidatures/me');
    expect(api.lastWithToken, isTrue);
    expect(candidatures, hasLength(1));
    expect(candidatures.single.status, 'ACCEPTEE');
  });
}
