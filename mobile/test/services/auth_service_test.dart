import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/auth_service.dart';

import '../helpers/fakes.dart';

void main() {
  group('AuthService.updateAccount', () {
    test(
      'envoie une requête PUT authentifiée et renvoie le compte mis à jour',
      () async {
        final storage = InMemoryAuthStorage()..token = 'mon-token';
        late http.Request capturedRequest;

        final client = MockClient((request) async {
          capturedRequest = request;
          return http.Response(
            jsonEncode({
              'id': 'dev-1',
              'email': 'new@example.com',
              'role': 'developer',
              'nom': 'Jrab',
              'prenom': 'Khalil',
              'adresse': 'Rue de Tunis',
              'ville': 'Tunis',
            }),
            200,
            headers: {'content-type': 'application/json'},
          );
        });

        final service = AuthService(
          api: ApiClient(storage: storage, client: client),
        );

        final user = await service.updateAccount(
          nom: '  Jrab  ',
          prenom: ' Khalil ',
          email: ' New@Example.com ',
          motDePasse: 'nouveau123',
          adresse: ' Rue de Tunis ',
          ville: ' Tunis ',
        );

        expect(capturedRequest.method, 'PUT');
        expect(capturedRequest.url.path, endsWith('/developpeurs/me'));
        expect(capturedRequest.headers['Authorization'], 'Bearer mon-token');

        final body = jsonDecode(capturedRequest.body) as Map<String, dynamic>;
        expect(body['nom'], 'Jrab');
        expect(body['prenom'], 'Khalil');
        expect(body['email'], 'new@example.com');
        expect(body['motDePasse'], 'nouveau123');
        expect(body['adresse'], 'Rue de Tunis');
        expect(body['ville'], 'Tunis');

        expect(user.id, 'dev-1');
        expect(user.email, 'new@example.com');
        expect(user.role, 'developer');
        expect(user.displayName, 'Khalil Jrab');
      },
    );

    test('omet le mot de passe quand il est vide', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      late http.Request capturedRequest;

      final client = MockClient((request) async {
        capturedRequest = request;
        return http.Response(
          jsonEncode({
            'id': 'dev-1',
            'email': 'dev@example.com',
            'role': 'developer',
            'nom': 'Jrab',
            'prenom': 'Khalil',
            'adresse': 'Rue de Tunis',
            'ville': 'Tunis',
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = AuthService(
        api: ApiClient(storage: storage, client: client),
      );

      await service.updateAccount(
        nom: 'Jrab',
        prenom: 'Khalil',
        email: 'dev@example.com',
        motDePasse: null,
        adresse: 'Rue de Tunis',
        ville: 'Tunis',
      );

      final body = jsonDecode(capturedRequest.body) as Map<String, dynamic>;
      expect(body.containsKey('motDePasse'), isFalse);
    });

    test('propage le message d\'erreur renvoyé par le serveur', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      final client = MockClient((request) async {
        return http.Response(
          jsonEncode({'message': 'Cette adresse e-mail est déjà utilisée.'}),
          400,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = AuthService(
        api: ApiClient(storage: storage, client: client),
      );

      await expectLater(
        service.updateAccount(
          nom: 'Jrab',
          prenom: 'Khalil',
          email: 'existant@example.com',
          adresse: 'Rue de Tunis',
          ville: 'Tunis',
        ),
        throwsA(
          isA<ApiException>()
              .having((error) => error.statusCode, 'statusCode', 400)
              .having(
                (error) => error.message,
                'message',
                'Cette adresse e-mail est déjà utilisée.',
              ),
        ),
      );
    });
  });
}
