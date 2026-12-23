import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/developer_service.dart';

import '../helpers/fakes.dart';

void main() {
  group('DeveloperService.getMonProfil', () {
    test('récupère et décode le profil développeur connecté', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      late http.Request capturedRequest;

      final client = MockClient((request) async {
        capturedRequest = request;
        return http.Response(
          jsonEncode({
            'biographie': 'Développeur Java et Flutter',
            'langagesPrincipaux': ['Java', 'Dart'],
            'competencesSupplementaires': ['React', 'Docker'],
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = DeveloperService(
        api: ApiClient(storage: storage, client: client),
      );

      final profile = await service.getMonProfil();

      expect(capturedRequest.method, 'GET');
      expect(capturedRequest.url.path, endsWith('/developpeurs/me/profil'));
      expect(capturedRequest.headers['Authorization'], 'Bearer mon-token');
      expect(profile.biographie, 'Développeur Java et Flutter');
      expect(profile.langagesPrincipaux, ['Java', 'Dart']);
      expect(profile.competencesSupplementaires, ['React', 'Docker']);
    });

    test('accepte un profil vide ou des listes absentes', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      final client = MockClient((request) async {
        return http.Response(
          jsonEncode({'biographie': null}),
          200,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = DeveloperService(
        api: ApiClient(storage: storage, client: client),
      );

      final profile = await service.getMonProfil();

      expect(profile.biographie, '');
      expect(profile.langagesPrincipaux, isEmpty);
      expect(profile.competencesSupplementaires, isEmpty);
    });

    test('propage le message d\'erreur du serveur', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      final client = MockClient((request) async {
        return http.Response(
          jsonEncode({'message': 'Profil développeur introuvable.'}),
          404,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = DeveloperService(
        api: ApiClient(storage: storage, client: client),
      );

      await expectLater(
        service.getMonProfil(),
        throwsA(
          isA<ApiException>()
              .having((error) => error.statusCode, 'statusCode', 404)
              .having(
                (error) => error.message,
                'message',
                'Profil développeur introuvable.',
              ),
        ),
      );
    });
  });
}
