import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/models/competence.dart';
import 'package:mobile/models/developer_profile.dart';
import 'package:mobile/screens/profile_edit_page.dart';
import 'package:mobile/screens/profile_page.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/developer_service.dart';

class FakeDeveloperService extends DeveloperService {
  List<Competence> catalogue = sampleCatalogue();
  ApiException? loadError;
  ApiException? updateError;
  DeveloperProfile? profile;
  DeveloperProfile? updateResult;
  int failuresRemaining = 0;
  int loadCalls = 0;
  int updateCalls = 0;
  Map<String, dynamic>? savedArguments;

  @override
  Future<DeveloperProfile> getMonProfil() async {
    return profile ??
        const DeveloperProfile(
          biographie: '',
          langagesPrincipaux: [],
          competencesSupplementaires: [],
        );
  }

  @override
  Future<List<Competence>> getCatalogueCompetences() async {
    loadCalls++;
    if (failuresRemaining > 0) {
      failuresRemaining--;
      throw loadError ?? const ApiException('Erreur catalogue');
    }
    if (loadError != null) throw loadError!;
    return catalogue;
  }

  @override
  Future<DeveloperProfile> updateMonProfil({
    required String biographie,
    required List<String> langagesPrincipaux,
    required List<String> competencesSupplementaires,
  }) async {
    updateCalls++;
    savedArguments = {
      'biographie': biographie,
      'langagesPrincipaux': List<String>.from(langagesPrincipaux),
      'competencesSupplementaires': List<String>.from(
        competencesSupplementaires,
      ),
    };
    if (updateError != null) throw updateError!;
    final updated =
        updateResult ??
        DeveloperProfile(
          biographie: biographie.trim(),
          langagesPrincipaux: List<String>.from(langagesPrincipaux),
          competencesSupplementaires: List<String>.from(
            competencesSupplementaires,
          ),
        );
    profile = updated;
    return updated;
  }
}

List<Competence> sampleCatalogue() {
  return const [
    Competence(id: '1', nom: 'Java', type: 'LANGAGE'),
    Competence(id: '2', nom: 'Python', type: 'LANGAGE'),
    Competence(id: '3', nom: 'JavaScript', type: 'LANGAGE'),
    Competence(id: '4', nom: 'TypeScript', type: 'LANGAGE'),
    Competence(id: '5', nom: 'Go', type: 'LANGAGE'),
    Competence(id: '6', nom: 'Rust', type: 'LANGAGE'),
    Competence(id: '7', nom: 'Spring Boot', type: 'FRAMEWORK'),
    Competence(id: '8', nom: 'React', type: 'BIBLIOTHEQUE'),
    Competence(id: '9', nom: 'Docker', type: 'BIBLIOTHEQUE'),
  ];
}

const initialProfile = DeveloperProfile(
  biographie: 'Ancienne biographie',
  langagesPrincipaux: ['Java', 'Python'],
  competencesSupplementaires: ['React'],
);

void useLargeScreen(WidgetTester tester) {
  tester.view.physicalSize = const Size(1080, 2600);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
}

void main() {
  testWidgets('pré-remplit le formulaire avec le profil actuel', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService();

    await tester.pumpWidget(
      MaterialApp(
        home: ProfileEditPage(
          initialProfile: initialProfile,
          developerService: fake,
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Ancienne biographie'), findsOneWidget);
    expect(find.text('Java'), findsOneWidget);
    expect(find.text('Python'), findsOneWidget);
    expect(find.text('React'), findsOneWidget);
    expect(find.text('2 / 5 sélectionnés'), findsOneWidget);
    expect(find.text('Docker (Bibliothèque)'), findsOneWidget);
    expect(find.text('Spring Boot (Framework)'), findsOneWidget);
  });

  testWidgets('limite la sélection à 5 langages principaux', (tester) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService();
    const profile = DeveloperProfile(
      biographie: '',
      langagesPrincipaux: ['Java', 'Python'],
      competencesSupplementaires: [],
    );

    await tester.pumpWidget(
      MaterialApp(
        home: ProfileEditPage(initialProfile: profile, developerService: fake),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('JavaScript'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('TypeScript'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Go'));
    await tester.pumpAndSettle();

    expect(find.text('5 / 5 sélectionnés'), findsOneWidget);

    await tester.tap(find.text('Rust'));
    await tester.pumpAndSettle();

    expect(
      find.text('Vous pouvez sélectionner au maximum 5 langages principaux.'),
      findsOneWidget,
    );
    expect(find.text('5 / 5 sélectionnés'), findsOneWidget);
    expect(fake.updateCalls, 0);
  });

  testWidgets('enregistre la biographie, les langages et les compétences', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService();

    await tester.pumpWidget(
      MaterialApp(
        home: ProfileEditPage(
          initialProfile: initialProfile,
          developerService: fake,
        ),
      ),
    );
    await tester.pumpAndSettle();

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Biographie'),
      'Nouvelle biographie',
    );
    await tester.tap(find.text('Docker (Bibliothèque)'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('JavaScript'));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();

    expect(fake.updateCalls, 1);
    expect(fake.savedArguments!['biographie'], 'Nouvelle biographie');
    expect(fake.savedArguments!['langagesPrincipaux'], [
      'Java',
      'Python',
      'JavaScript',
    ]);
    expect(fake.savedArguments!['competencesSupplementaires'], [
      'React',
      'Docker',
    ]);
    expect(find.text('Profil modifié avec succès.'), findsOneWidget);
    expect(find.text('Retour au profil'), findsOneWidget);
  });

  testWidgets('affiche l\'erreur renvoyée par le backend', (tester) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService()
      ..updateError = const ApiException(
        'Vous pouvez sélectionner au maximum 5 langages principaux.',
        statusCode: 400,
      );

    await tester.pumpWidget(
      MaterialApp(
        home: ProfileEditPage(
          initialProfile: initialProfile,
          developerService: fake,
        ),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();

    expect(
      find.text('Vous pouvez sélectionner au maximum 5 langages principaux.'),
      findsOneWidget,
    );
  });

  testWidgets(
    'affiche l\'erreur de chargement du catalogue et permet de réessayer',
    (tester) async {
      useLargeScreen(tester);
      final fake = FakeDeveloperService()
        ..loadError = const ApiException(
          'Catalogue indisponible',
          statusCode: 500,
        );

      await tester.pumpWidget(
        MaterialApp(
          home: ProfileEditPage(
            initialProfile: initialProfile,
            developerService: fake,
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Catalogue indisponible'), findsOneWidget);
      expect(find.text('Réessayer'), findsOneWidget);

      fake.loadError = null;
      await tester.tap(find.text('Réessayer'));
      await tester.pumpAndSettle();

      expect(fake.loadCalls, 2);
      expect(find.text('Ancienne biographie'), findsOneWidget);
    },
  );

  testWidgets('la page de profil ouvre la modification et recharge le profil', (
    tester,
  ) async {
    useLargeScreen(tester);
    final fake = FakeDeveloperService()..profile = initialProfile;

    await tester.pumpWidget(
      MaterialApp(home: ProfilePage(developerService: fake)),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.byTooltip('Modifier mon profil'));
    await tester.pumpAndSettle();
    expect(find.text('Modifier mon profil'), findsOneWidget);

    await tester.enterText(
      find.widgetWithText(TextFormField, 'Biographie'),
      'Profil mis à jour',
    );
    await tester.tap(find.text('Enregistrer les modifications'));
    await tester.pumpAndSettle();
    expect(find.text('Profil modifié avec succès.'), findsOneWidget);

    await tester.tap(find.text('Retour au profil'));
    await tester.pumpAndSettle();

    expect(find.text('Mon profil'), findsOneWidget);
    expect(find.text('Profil mis à jour'), findsOneWidget);
  });
}
