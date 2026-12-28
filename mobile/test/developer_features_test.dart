import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:mobile/models/developer_models.dart';
import 'package:mobile/models/user.dart';
import 'package:mobile/router/app_router.dart';
import 'package:mobile/screens/account_edit_page.dart';
import 'package:mobile/screens/applications_page.dart';
import 'package:mobile/screens/home_page.dart';
import 'package:mobile/screens/job_detail_page.dart';
import 'package:mobile/screens/jobs_page.dart';
import 'package:mobile/screens/profile_page.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/auth_service.dart';
import 'package:mobile/services/developer_service.dart';
import 'package:mobile/services/auth_storage.dart';
import 'package:mobile/theme/app_theme.dart';

class FakeDeveloperService extends DeveloperService {
  FakeDeveloperService({this.jobs = const []});

  final List<Job> jobs;
  bool accountUpdated = false;
  bool profileUpdated = false;
  bool applied = false;

  final profile = const DeveloperProfile(
    nom: 'Dupont',
    prenom: 'Dev',
    email: 'dev@test.com',
    bio: 'Développeur Flutter',
    languages: ['Dart', 'Java'],
    skills: ['Spring'],
  );

  @override
  Future<Map<String, dynamic>> updateAccount({
    required String nom,
    required String prenom,
    required String adresse,
    required String ville,
  }) async {
    accountUpdated = true;
    return {};
  }

  @override
  Future<DeveloperProfile> getProfile() async => profile;

  @override
  Future<List<Competence>> getCompetences({String? type}) async => const [
    Competence(id: 'dart', nom: 'Dart', type: 'LANGAGE'),
    Competence(id: 'java', nom: 'Java', type: 'LANGAGE'),
    Competence(id: 'python', nom: 'Python', type: 'LANGAGE'),
    Competence(id: 'spring', nom: 'Spring', type: 'FRAMEWORK'),
  ];

  @override
  Future<DeveloperProfile> updateProfile({
    String? bio,
    required List<String> languages,
    required List<String> skills,
    String? nom,
    String? prenom,
    String? adresse,
    String? ville,
    String? professionalTitle,
    String? availability,
    String? photoUrl,
    String? cvUrl,
    List<ProfileExperience>? experiences,
    List<ProfileEducation>? education,
    List<ProfileProject>? projects,
    List<String>? spokenLanguages,
    List<String>? certifications,
    ProfileLinks? links,
    JobPreferences? preferences,
  }) async {
    profileUpdated = true;
    return DeveloperProfile(
      nom: profile.nom,
      prenom: profile.prenom,
      bio: bio,
      languages: languages,
      skills: skills,
    );
  }

  @override
  Future<JobPage> getJobs({
    int page = 0,
    String search = '',
    String competence = '',
  }) async {
    return JobPage(jobs: page == 0 ? jobs : const [], hasNext: false);
  }

  @override
  Future<JobDetail> getJob(String id) async => const JobDetail(
    id: 'job-1',
    title: 'Développeur Flutter',
    description: 'Construire une application mobile.',
    organisation: 'DevOnDeck',
    requirements: [Requirement('Dart', 'OBLIGATOIRE', 2)],
  );

  @override
  Future<Application?> getApplicationStatus(String id) async => null;

  @override
  Future<Application> apply(String id) async {
    applied = true;
    return const Application('job-1', 'EN_ATTENTE', '2026-12-24');
  }

  @override
  Future<MatchingResult> getMatching(String id) async => const MatchingResult(
    50,
    [SkillResult('Dart', true, status: 'OBLIGATOIRE', weight: 2)],
  );

  @override
  Future<SkillGap> getSkillGap(String id) async =>
      const SkillGap(['Spring'], 50, matched: ['Dart']);

  @override
  Future<List<Application>> getApplications() async => const [
    Application('job-1', 'ACCEPTEE', '2026-12-24', jobTitle: 'Flutter'),
  ];
}

class FakeAuthService extends AuthService {
  bool loggedOut = false;

  @override
  Future<void> logout() async => loggedOut = true;
}

class FakeApiClient extends ApiClient {
  final List<String> calls = [];

  @override
  Future<dynamic> getData(String path, {bool withToken = false}) async {
    calls.add(path);
    if (path.startsWith('/postes')) {
      return {
        'content': [
          {'id': 'job-1', 'titre': 'Flutter', 'description': 'Mobile'},
        ],
        'last': true,
        'totalPages': 1,
      };
    }
    return {
      'content': [
        {'posteId': 'job-1', 'statut': 'EN_ATTENTE', 'dateCandidature': 'now'},
      ],
    };
  }
}

class ProfileApiClient extends ApiClient {
  Map<String, dynamic>? savedBody;
  String? savedPath;

  @override
  Future<Map<String, dynamic>> put(
    String path,
    Map<String, dynamic> body, {
    bool withToken = false,
  }) async {
    savedPath = path;
    savedBody = body;
    return body;
  }
}

class MemoryAuthStorage extends AuthStorage {
  String? token;

  @override
  Future<void> saveToken(String value) async => token = value;

  @override
  Future<String?> getToken() async => token;

  @override
  Future<void> deleteToken() async => token = null;
}

class LoginApiClient extends ApiClient {
  LoginApiClient(AuthStorage storage, this.role) : super(storage: storage);
  final String role;
  bool receivedMobileHeader = false;

  @override
  Future<Map<String, dynamic>> post(
    String path,
    Map<String, dynamic> body, {
    bool withToken = false,
    bool mobileClient = false,
  }) async {
    receivedMobileHeader = mobileClient;
    return {
      'token': 'token-1',
      'user': {'id': '1', 'email': body['email'], 'role': role},
    };
  }
}

void main() {
  test('parse les réponses matching et skill gap du backend', () {
    final matching = MatchingResult.fromJson({
      'pourcentage': 75,
      'details': [
        {
          'competence': 'Dart',
          'possede': true,
          'poids': 2,
          'statut': 'OBLIGATOIRE',
        },
      ],
    });
    final gap = SkillGap.fromJson({
      'pourcentageCorrespondance': 50,
      'competencesCorrespondantes': [
        {'competence': 'Dart'},
      ],
      'competencesManquantes': [
        {'competence': 'Spring'},
      ],
    });

    expect(matching.percentage, 75);
    expect(matching.details.single.matched, isTrue);
    expect(matching.details.single.weight, 2);
    expect(gap.newScore, 50);
    expect(gap.missing, ['Spring']);
    expect(gap.matched, ['Dart']);
  });

  test('parse les informations détaillées du profil', () {
    final profile = DeveloperProfile.fromJson({
      'nom': 'Dupont',
      'prenom': 'Dev',
      'titreProfessionnel': 'Développeur Flutter',
      'experiences': [
        {'poste': 'Développeur', 'entreprise': 'DevOnDeck'},
      ],
      'formations': [
        {'diplome': 'Licence', 'etablissement': 'Université'},
      ],
      'projets': [
        {'nom': 'Portfolio', 'lien': 'https://example.test'},
      ],
      'liens': {'github': 'https://github.com/dev'},
      'preferencesEmploi': {
        'roleSouhaite': 'Mobile',
        'salaireAttendu': 2500,
        'salairePrivé': true,
      },
    });

    expect(profile.professionalTitle, 'Développeur Flutter');
    expect(profile.experiences.single.entreprise, 'DevOnDeck');
    expect(profile.education.single.diplome, 'Licence');
    expect(profile.projects.single.nom, 'Portfolio');
    expect(profile.links.github, 'https://github.com/dev');
    expect(profile.preferences.role, 'Mobile');
    expect(profile.preferences.expectedSalary, 2500);
    expect(profile.preferences.salaryPrivate, isTrue);
  });

  test('le service refuse plus de cinq langages', () async {
    final service = DeveloperService();
    expect(
      service.updateProfile(
        languages: const ['1', '2', '3', '4', '5', '6'],
        skills: const [],
      ),
      throwsA(isA<ApiException>()),
    );
  });

  test('envoie les champs du profil complet au backend', () async {
    final api = ProfileApiClient();
    final service = DeveloperService(api: api);

    await service.updateProfile(
      languages: const ['Dart'],
      skills: const ['Spring'],
      nom: ' Dupont ',
      experiences: const [
        ProfileExperience(poste: 'Développeur', entreprise: 'DevOnDeck'),
      ],
      links: const ProfileLinks(github: 'https://github.com/dev'),
      preferences: const JobPreferences(role: 'Mobile', salaryPrivate: true),
    );

    expect(api.savedPath, '/developpeurs/me/profil');
    expect(api.savedBody?['nom'], 'Dupont');
    expect(api.savedBody?['langagesPrincipaux'], ['Dart']);
    expect(
      (api.savedBody?['experiences'] as List).single['entreprise'],
      'DevOnDeck',
    );
    expect(
      (api.savedBody?['liens'] as Map)['github'],
      'https://github.com/dev',
    );
    expect(
      (api.savedBody?['preferencesEmploi'] as Map)['salairePrivé'],
      isTrue,
    );
  });

  test('la connexion stocke le token et refuse une organisation', () async {
    final storage = MemoryAuthStorage();
    final api = LoginApiClient(storage, 'developer');
    final user = await AuthService(api: api).login('dev@test.com', 'secret');
    expect(user.role, 'developer');
    expect(storage.token, 'token-1');
    expect(api.receivedMobileHeader, isTrue);

    final organizationStorage = MemoryAuthStorage();
    final organizationApi = LoginApiClient(organizationStorage, 'organization');
    expect(
      AuthService(api: organizationApi).login('org@test.com', 'secret'),
      throwsA(isA<ApiException>()),
    );
    expect(organizationStorage.token, isNull);
  });

  test(
    'le service lit une page Spring et une liste paginée de candidatures',
    () async {
      final api = FakeApiClient();
      final service = DeveloperService(api: api);
      final jobs = await service.getJobs();
      final applications = await service.getApplications();

      expect(jobs.jobs.single.title, 'Flutter');
      expect(jobs.hasNext, isFalse);
      expect(applications.single.status, 'EN_ATTENTE');
      expect(api.calls, contains('/postes?page=0&size=10'));
    },
  );

  testWidgets('affiche le profil et ses compétences', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.light,
        home: Scaffold(
          body: ProfilePage(service: FakeDeveloperService()),
          bottomNavigationBar: NavigationBar(
            selectedIndex: 2,
            destinations: const [
              NavigationDestination(
                icon: Icon(Icons.home_outlined),
                label: 'Accueil',
              ),
              NavigationDestination(
                icon: Icon(Icons.work_outline),
                label: 'Postes',
              ),
              NavigationDestination(
                icon: Icon(Icons.person_outline),
                label: 'Profil',
              ),
              NavigationDestination(
                icon: Icon(Icons.assignment_outlined),
                label: 'Candidatures',
              ),
            ],
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Développeur Flutter'), findsOneWidget);
    expect(find.text('Dart, Java'), findsOneWidget);
    expect(find.text('Spring'), findsOneWidget);

    await tester.scrollUntilVisible(
      find.text('Modifier le profil'),
      400,
      scrollable: find.byType(Scrollable).first,
    );
    await tester.tap(find.text('Modifier le profil'));
    await tester.pumpAndSettle();
    expect(find.text('Informations personnelles'), findsOneWidget);
    expect(find.text('Disponibilité'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('permet de sélectionner un langage depuis le catalogue', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(1000, 1800);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    await tester.pumpWidget(
      MaterialApp(home: ProfilePage(service: FakeDeveloperService())),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.byIcon(Icons.edit));
    await tester.pumpAndSettle();
    final continueButton = find.widgetWithText(FilledButton, 'Continuer').first;
    await tester.ensureVisible(continueButton);
    await tester.tap(continueButton);
    await tester.pumpAndSettle();

    final languageSelector = find.byKey(const ValueKey('Ajouter un langage'));
    await tester.ensureVisible(languageSelector);
    expect(find.text('Ajouter un langage'), findsOneWidget);
    await tester.tap(languageSelector);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Python').last);
    await tester.pumpAndSettle();

    expect(find.text('3/5 langages sélectionnés'), findsOneWidget);
    expect(find.text('Python'), findsOneWidget);
  });

  testWidgets('modifie le compte et affiche le succès', (tester) async {
    final service = FakeDeveloperService();
    await tester.pumpWidget(
      MaterialApp(
        home: AccountEditPage(
          user: const User(
            id: '1',
            email: 'dev@test.com',
            role: 'developer',
            nom: 'Dupont',
            prenom: 'Dev',
            adresse: 'Rue 1',
            ville: 'Tunis',
          ),
          service: service,
        ),
      ),
    );
    await tester.tap(find.text('Enregistrer'));
    await tester.pumpAndSettle();

    expect(service.accountUpdated, isTrue);
    expect(find.text('Compte modifié avec succès.'), findsOneWidget);
  });

  testWidgets('affiche la liste des postes et le détail', (tester) async {
    final service = FakeDeveloperService(
      jobs: const [Job(id: 'job-1', title: 'Flutter', description: 'Mobile')],
    );
    await tester.pumpWidget(MaterialApp(home: JobsPage(service: service)));
    await tester.pumpAndSettle();
    expect(find.text('Flutter'), findsOneWidget);

    await tester.tap(find.text('Flutter'));
    await tester.pumpAndSettle();
    expect(find.text('Détail du poste'), findsOneWidget);
    expect(find.text('Dart'), findsOneWidget);
    await tester.tap(find.text('Matching'));
    await tester.pumpAndSettle();
    expect(find.text('Matching : 50%'), findsOneWidget);
    await tester.tap(find.text('Skill Gap'));
    await tester.pumpAndSettle();
    expect(find.text('Skill Gap : 50%'), findsOneWidget);
    expect(find.textContaining('Spring'), findsOneWidget);
  });

  testWidgets('confirme une candidature et affiche le résultat', (
    tester,
  ) async {
    final service = FakeDeveloperService();
    await tester.pumpWidget(
      MaterialApp(
        home: JobDetailPage(jobId: 'job-1', service: service),
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Postuler'));
    await tester.pump();
    await tester.tap(find.text('Confirmer'));
    await tester.pumpAndSettle();

    expect(service.applied, isTrue);
    expect(find.text('Candidature envoyée.'), findsOneWidget);
  });

  testWidgets('affiche le suivi avec un badge de statut', (tester) async {
    await tester.pumpWidget(
      MaterialApp(home: ApplicationsPage(service: FakeDeveloperService())),
    );
    await tester.pumpAndSettle();

    expect(find.text('Flutter'), findsOneWidget);
    expect(find.text('Acceptée'), findsOneWidget);
  });

  testWidgets('déconnecte et revient à la connexion', (tester) async {
    final auth = FakeAuthService();
    await tester.pumpWidget(
      MaterialApp(
        home: HomePage(
          user: const User(id: '1', email: 'dev@test.com', role: 'developer'),
          authService: auth,
        ),
      ),
    );
    await tester.tap(find.byIcon(Icons.logout_rounded));
    await tester.pumpAndSettle();

    expect(auth.loggedOut, isTrue);
    expect(find.text('Connexion développeur'), findsOneWidget);
  });

  testWidgets('GoRouter protège les routes privées', (tester) async {
    final auth = AuthController(authService: FakeAuthService())
      ..loading = false;
    final router = createAppRouter(auth);
    await tester.pumpWidget(MaterialApp.router(routerConfig: router));
    await tester.pumpAndSettle();

    expect(find.text('Connexion développeur'), findsOneWidget);
    auth.setUser(
      const User(
        id: '1',
        email: 'dev@test.com',
        role: 'developer',
        nom: 'Dupont',
        prenom: 'Dev',
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Bienvenue'), findsOneWidget);
    expect(router.routeInformationProvider.value.uri.path, '/home');
    router.dispose();
    auth.dispose();
  });
}
