import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/models/user.dart';
import 'package:mobile/screens/account_edit_page.dart';
import 'package:mobile/screens/home_page.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/auth_service.dart';

class FakeAuthService extends AuthService {
  User? updateResult;
  ApiException? updateError;
  bool loggedOut = false;
  int updateCalls = 0;
  Map<String, dynamic>? lastArguments;

  @override
  Future<User> updateAccount({
    required String nom,
    required String prenom,
    required String email,
    String? motDePasse,
    required String adresse,
    required String ville,
  }) async {
    updateCalls++;
    lastArguments = {
      'nom': nom,
      'prenom': prenom,
      'email': email,
      'motDePasse': motDePasse,
      'adresse': adresse,
      'ville': ville,
    };
    if (updateError != null) throw updateError!;
    return updateResult!;
  }

  @override
  Future<void> logout() async {
    loggedOut = true;
  }
}

User buildUser({
  String email = 'khalil@example.com',
  String nom = 'Jrab',
  String prenom = 'Khalil',
}) {
  return User(
    id: 'dev-1',
    email: email,
    role: 'developer',
    nom: nom,
    prenom: prenom,
    adresse: 'Rue de Tunis',
    ville: 'Tunis',
  );
}

void useLargeScreen(WidgetTester tester) {
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
}

void main() {
  testWidgets('pré-remplit les champs du compte développeur', (tester) async {
    useLargeScreen(tester);
    await tester.pumpWidget(
      MaterialApp(
        home: AccountEditPage(
          user: buildUser(),
          authService: FakeAuthService(),
        ),
      ),
    );

    expect(find.text('Modifier mon compte'), findsOneWidget);
    expect(find.text('Khalil'), findsOneWidget);
    expect(find.text('Jrab'), findsOneWidget);
    expect(find.text('khalil@example.com'), findsOneWidget);
    expect(find.text('Rue de Tunis'), findsOneWidget);
    expect(find.text('Tunis'), findsOneWidget);
  });

  testWidgets('enregistre les modifications et affiche un message de succès', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeAuthService()
      ..updateResult = buildUser(nom: 'Ben Ali', prenom: 'Sami');
    await tester.pumpWidget(
      MaterialApp(
        home: AccountEditPage(user: buildUser(), authService: fake),
      ),
    );

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Nom'),
      'Ben Ali',
    );
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Prénom'),
      'Sami',
    );
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Nouveau mot de passe (facultatif)'),
      'nouveau123',
    );
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Confirmer le nouveau mot de passe'),
      'nouveau123',
    );

    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();

    expect(fake.updateCalls, 1);
    expect(fake.lastArguments!['nom'], 'Ben Ali');
    expect(fake.lastArguments!['prenom'], 'Sami');
    expect(fake.lastArguments!['motDePasse'], 'nouveau123');
    expect(find.text('Compte modifié avec succès.'), findsOneWidget);
    expect(find.text('Retour à l’accueil'), findsOneWidget);
  });

  testWidgets('affiche un message d\'erreur quand la modification échoue', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeAuthService()
      ..updateError = const ApiException(
        'Cette adresse e-mail est déjà utilisée.',
        statusCode: 400,
      );
    await tester.pumpWidget(
      MaterialApp(
        home: AccountEditPage(user: buildUser(), authService: fake),
      ),
    );

    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();

    expect(
      find.text('Cette adresse e-mail est déjà utilisée.'),
      findsOneWidget,
    );
  });

  testWidgets('valide le mot de passe et sa confirmation', (tester) async {
    useLargeScreen(tester);
    final fake = FakeAuthService()..updateResult = buildUser();
    await tester.pumpWidget(
      MaterialApp(
        home: AccountEditPage(user: buildUser(), authService: fake),
      ),
    );

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Nouveau mot de passe (facultatif)'),
      '123',
    );
    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();

    expect(find.text('Minimum 6 caractères.'), findsOneWidget);
    expect(fake.updateCalls, 0);

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Nouveau mot de passe (facultatif)'),
      'nouveau123',
    );
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Confirmer le nouveau mot de passe'),
      'different123',
    );
    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();

    expect(find.text('Les mots de passe sont différents.'), findsOneWidget);
    expect(fake.updateCalls, 0);
  });

  testWidgets('déconnecte et redirige si l\'adresse e-mail a changé', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeAuthService()
      ..updateResult = buildUser(email: 'nouveau@example.com');
    await tester.pumpWidget(
      MaterialApp(
        home: AccountEditPage(user: buildUser(), authService: fake),
      ),
    );

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Adresse e-mail'),
      'nouveau@example.com',
    );
    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();

    expect(fake.loggedOut, isTrue);
    expect(
      find.text(
        'Adresse e-mail modifiée avec succès. Reconnectez-vous avec votre nouvelle adresse.',
      ),
      findsOneWidget,
    );
  });

  testWidgets(
    'la page d\'accueil ouvre la modification du compte et se met à jour',
    (tester) async {
      useLargeScreen(tester);
      final fake = FakeAuthService()
        ..updateResult = buildUser(nom: 'Ben Ali', prenom: 'Sami');
      await tester.pumpWidget(
        MaterialApp(
          home: HomePage(user: buildUser(), authService: fake),
        ),
      );

      await tester.tap(find.byTooltip('Modifier mon compte'));
      await tester.pumpAndSettle();
      expect(find.text('Modifier mon compte'), findsOneWidget);

      await tester.enterText(
        find.widgetWithText(TextFormField, 'Nom'),
        'Ben Ali',
      );
      await tester.enterText(
        find.widgetWithText(TextFormField, 'Prénom'),
        'Sami',
      );
      await tester.tap(find.text('Enregistrer les modifications'));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Retour à l’accueil'));
      await tester.pumpAndSettle();

      expect(find.text('Bienvenue Sami Ben Ali'), findsOneWidget);
    },
  );
}
