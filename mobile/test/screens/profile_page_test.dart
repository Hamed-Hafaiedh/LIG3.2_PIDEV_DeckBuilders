import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/models/developer_profile.dart';
import 'package:mobile/models/user.dart';
import 'package:mobile/screens/home_page.dart';
import 'package:mobile/screens/profile_page.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/developer_service.dart';

class FakeDeveloperService extends DeveloperService {
  DeveloperProfile? profile;
  ApiException? error;
  int failuresRemaining = 0;
  int calls = 0;
  Completer<DeveloperProfile>? completer;

  @override
  Future<DeveloperProfile> getMonProfil() async {
    calls++;
    if (completer != null) return completer!.future;
    if (failuresRemaining > 0) {
      failuresRemaining--;
      throw error ?? const ApiException('Erreur serveur');
    }
    if (error != null) throw error!;
    return profile ??
        const DeveloperProfile(
          biographie: '',
          langagesPrincipaux: [],
          competencesSupplementaires: [],
        );
  }
}

const sampleProfile = DeveloperProfile(
  biographie: 'Développeur Java et Flutter',
  langagesPrincipaux: ['Java', 'Dart'],
  competencesSupplementaires: ['React', 'Docker'],
);

void useLargeScreen(WidgetTester tester) {
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
}

void main() {
  testWidgets('affiche un indicateur de chargement puis le profil', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService()
      ..completer = Completer<DeveloperProfile>();

    await tester.pumpWidget(
      MaterialApp(home: ProfilePage(developerService: fake)),
    );

    expect(find.byType(CircularProgressIndicator), findsOneWidget);

    fake.completer!.complete(sampleProfile);
    await tester.pumpAndSettle();

    expect(find.text('Mon profil'), findsOneWidget);
    expect(find.text('Développeur Java et Flutter'), findsOneWidget);
    expect(find.text('Java'), findsOneWidget);
    expect(find.text('Dart'), findsOneWidget);
    expect(find.text('React'), findsOneWidget);
    expect(find.text('Docker'), findsOneWidget);
  });

  testWidgets('affiche des messages clairs quand le profil est vide', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService()
      ..profile = const DeveloperProfile(
        biographie: '',
        langagesPrincipaux: [],
        competencesSupplementaires: [],
      );

    await tester.pumpWidget(
      MaterialApp(home: ProfilePage(developerService: fake)),
    );
    await tester.pumpAndSettle();

    expect(find.text('Aucune biographie renseignée.'), findsOneWidget);
    expect(find.text('Aucun langage principal sélectionné.'), findsOneWidget);
    expect(
      find.text('Aucune compétence supplémentaire sélectionnée.'),
      findsOneWidget,
    );
  });

  testWidgets('affiche l\'erreur et permet de réessayer', (tester) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService()
      ..profile = sampleProfile
      ..failuresRemaining = 1
      ..error = const ApiException(
        'Impossible de charger le profil.',
        statusCode: 500,
      );

    await tester.pumpWidget(
      MaterialApp(home: ProfilePage(developerService: fake)),
    );
    await tester.pumpAndSettle();

    expect(find.text('Impossible de charger le profil.'), findsOneWidget);
    expect(find.text('Réessayer'), findsOneWidget);

    // Le serveur répond correctement au nouvel essai.
    fake.error = null;
    await tester.tap(find.text('Réessayer'));
    await tester.pumpAndSettle();

    expect(fake.calls, 2);
    expect(find.text('Développeur Java et Flutter'), findsOneWidget);
  });

  testWidgets('la page d\'accueil ouvre la consultation du profil', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService()..profile = sampleProfile;
    final user = const User(
      id: 'dev-1',
      email: 'khalil@example.com',
      role: 'developer',
      nom: 'Jrab',
      prenom: 'Khalil',
    );

    await tester.pumpWidget(
      MaterialApp(
        home: HomePage(user: user, developerService: fake),
      ),
    );

    await tester.tap(find.text('Voir mon profil'));
    await tester.pumpAndSettle();

    expect(find.text('Profil développeur'), findsOneWidget);
    expect(find.text('Développeur Java et Flutter'), findsOneWidget);
  });
}
