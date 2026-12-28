import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:mobile/screens/login_page.dart';
import 'package:mobile/screens/register_page.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/auth_service.dart';
import 'package:mobile/models/user.dart';

class FakeAuthService extends AuthService {
  final bool shouldFail;

  FakeAuthService({this.shouldFail = false});

  @override
  Future<User> login(String email, String password) async {
    if (shouldFail) {
      throw const ApiException('Identifiants incorrects.', statusCode: 401);
    }
    return const User(
      id: '1',
      email: 'dev@test.com',
      role: 'developer',
      nom: 'Dupont',
      prenom: 'Dev',
    );
  }

  @override
  Future<void> registerDeveloper({
    required String nom,
    required String prenom,
    required String email,
    required String adresse,
    required String ville,
    required String password,
  }) async {}
}

void main() {
  testWidgets('affiche l’écran de connexion', (tester) async {
    await tester.pumpWidget(MaterialApp(home: LoginPage()));

    expect(find.text('DevOnDeck'), findsOneWidget);
  });

  testWidgets('affiche le refus pour une organisation', (tester) async {
    await tester.pumpWidget(
      MaterialApp(home: LoginPage(errorMessage: mobileDeveloperOnlyMessage)),
    );

    expect(find.text(mobileDeveloperOnlyMessage), findsOneWidget);
  });

  test('refuse le rôle organisation', () {
    final organization = User(
      id: '1',
      email: 'organisation@test.tn',
      role: 'organization',
    );

    expect(() => ensureDeveloper(organization), throwsA(isA<ApiException>()));
  });

  testWidgets('connecte un développeur avec des identifiants valides', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(home: LoginPage(authService: FakeAuthService())),
    );

    await tester.enterText(find.byType(TextFormField).at(0), 'dev@test.com');
    await tester.enterText(find.byType(TextFormField).at(1), 'password');
    await tester.tap(find.text('Se connecter'));
    await tester.pumpAndSettle();

    expect(find.text('Dev Dupont'), findsOneWidget);
  });

  testWidgets('affiche une erreur lorsque la connexion échoue', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: LoginPage(authService: FakeAuthService(shouldFail: true)),
      ),
    );

    await tester.enterText(find.byType(TextFormField).at(0), 'dev@test.com');
    await tester.enterText(find.byType(TextFormField).at(1), 'wrong');
    await tester.tap(find.text('Se connecter'));
    await tester.pumpAndSettle();

    expect(find.text('Identifiants incorrects.'), findsOneWidget);
  });

  testWidgets('inscrit un développeur et revient à la connexion', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(home: RegisterPage(authService: FakeAuthService())),
    );

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'Dupont');
    await tester.enterText(fields.at(1), 'Dev');
    await tester.enterText(fields.at(2), 'dev@test.com');
    await tester.enterText(fields.at(3), '10 rue Test');
    await tester.enterText(fields.at(4), 'Tunis');
    await tester.enterText(fields.at(5), 'password');
    await tester.enterText(fields.at(6), 'password');
    final createButton = find.text('Créer mon compte');
    await tester.ensureVisible(createButton);
    await tester.tap(createButton);
    await tester.pumpAndSettle();

    expect(
      find.text('Compte créé avec succès. Connectez-vous.'),
      findsOneWidget,
    );
  });
}
