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

  group('DeveloperService.getCatalogueCompetences', () {
    test('récupère la liste des compétences du catalogue', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      late http.Request capturedRequest;

      final client = MockClient((request) async {
        capturedRequest = request;
        return http.Response(
          jsonEncode([
            {'id': '1', 'nom': 'Java', 'type': 'LANGAGE'},
            {'id': '2', 'nom': 'React', 'type': 'BIBLIOTHEQUE'},
          ]),
          200,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = DeveloperService(
        api: ApiClient(storage: storage, client: client),
      );

      final competences = await service.getCatalogueCompetences();

      expect(capturedRequest.method, 'GET');
      expect(capturedRequest.url.path, endsWith('/developpeurs/competences'));
      expect(capturedRequest.headers['Authorization'], 'Bearer mon-token');
      expect(competences.length, 2);
      expect(competences[0].nom, 'Java');
      expect(competences[0].estLangage, isTrue);
      expect(competences[1].nom, 'React');
      expect(competences[1].estLangage, isFalse);
      expect(competences[1].libelleType, 'Bibliothèque');
    });
  });

  group('DeveloperService.updateMonProfil', () {
    test('envoie le profil modifié et décode la réponse', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      late http.Request capturedRequest;

      final client = MockClient((request) async {
        capturedRequest = request;
        return http.Response(
          jsonEncode({
            'biographie': 'Nouvelle bio',
            'langagesPrincipaux': ['Java', 'Dart'],
            'competencesSupplementaires': ['Docker'],
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = DeveloperService(
        api: ApiClient(storage: storage, client: client),
      );

      final profile = await service.updateMonProfil(
        biographie: ' Nouvelle bio ',
        langagesPrincipaux: ['Java', 'Dart'],
        competencesSupplementaires: ['Docker'],
      );

      expect(capturedRequest.method, 'PUT');
      expect(capturedRequest.url.path, endsWith('/developpeurs/me/profil'));
      expect(capturedRequest.headers['Authorization'], 'Bearer mon-token');

      final body = jsonDecode(capturedRequest.body) as Map<String, dynamic>;
      expect(body['biographie'], 'Nouvelle bio');
      expect(body['langagesPrincipaux'], ['Java', 'Dart']);
      expect(body['competencesSupplementaires'], ['Docker']);

      expect(profile.biographie, 'Nouvelle bio');
      expect(profile.langagesPrincipaux, ['Java', 'Dart']);
      expect(profile.competencesSupplementaires, ['Docker']);
    });

    test('propage l\'erreur de validation du backend', () async {
      final storage = InMemoryAuthStorage()..token = 'mon-token';
      final client = MockClient((request) async {
        return http.Response(
          jsonEncode({
            'message':
                "La compétence 'React' doit appartenir à la catégorie LANGAGE pour être un langage principal.",
          }),
          400,
          headers: {'content-type': 'application/json'},
        );
      });

      final service = DeveloperService(
        api: ApiClient(storage: storage, client: client),
      );

      await expectLater(
        service.updateMonProfil(
          biographie: 'Bio',
          langagesPrincipaux: ['React'],
          competencesSupplementaires: [],
        ),
        throwsA(
          isA<ApiException>()
              .having((error) => error.statusCode, 'statusCode', 400)
              .having(
                (error) => error.message,
                'message',
                "La compétence 'React' doit appartenir à la catégorie LANGAGE pour être un langage principal.",
              ),
        ),
      );
    });
  });
}
