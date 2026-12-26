import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'package:mobile/models/user.dart';
import 'package:mobile/screens/home_page.dart';
import 'package:mobile/screens/login_page.dart';
import 'package:mobile/services/auth_service.dart';
import 'package:mobile/services/auth_storage.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late AuthStorage storage;
  late AuthService authService;

  setUp(() {
    FlutterSecureStorage.setMockInitialValues({});
    storage = AuthStorage();
    authService = AuthService();
  });

  test('DOD-195 : suppression du token après déconnexion', () async {
    await storage.saveToken('token-test');

    expect(await storage.getToken(), 'token-test');

    await authService.logout();

    expect(await storage.getToken(), isNull);
  });

  test('DOD-196 : aucune session active après déconnexion', () async {
    await storage.saveToken('token-test');

    expect(await authService.hasToken(), isTrue);

    await authService.logout();

    expect(await authService.hasToken(), isFalse);

    final newAuthService = AuthService();

    expect(await newAuthService.hasToken(), isFalse);
  });

  testWidgets('DOD-197 : redirection Login et suppression de la navigation', (
    tester,
  ) async {
    await storage.saveToken('token-test');

    final user = User(id: '1', email: 'developer@test.tn', role: 'developer');

    await tester.pumpWidget(
      MaterialApp(
        home: HomePage(user: user, authService: authService),
      ),
    );

    expect(find.byType(HomePage), findsOneWidget);
    expect(find.byIcon(Icons.logout), findsOneWidget);

    await tester.tap(find.byIcon(Icons.logout));
    await tester.pumpAndSettle();

    expect(find.byType(LoginPage), findsOneWidget);
    expect(find.byType(HomePage), findsNothing);
    expect(await storage.getToken(), isNull);

    final context = tester.element(find.byType(LoginPage));

    expect(Navigator.of(context).canPop(), isFalse);
  });
}
