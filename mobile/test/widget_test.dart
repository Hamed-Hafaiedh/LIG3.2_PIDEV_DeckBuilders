import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:mobile/screens/login_page.dart';
import 'package:mobile/services/api_client.dart';
import 'package:mobile/services/auth_service.dart';
import 'package:mobile/models/user.dart';

void main() {
  testWidgets('affiche l’écran de connexion', (tester) async {
    await tester.pumpWidget(MaterialApp(home: LoginPage()));

    expect(find.text('DevOnDeck'), findsOneWidget);
  });

  testWidgets('affiche le refus pour une organisation', (tester) async {
    await tester.pumpWidget(MaterialApp(
      home: LoginPage(errorMessage: mobileDeveloperOnlyMessage),
    ));

    expect(find.text(mobileDeveloperOnlyMessage), findsOneWidget);
  });

  test('refuse le rôle organisation', () {
    final organization = User(
      id: '1',
      email: 'organisation@test.tn',
      role: 'organization',
    );

    expect(
      () => ensureDeveloper(organization),
      throwsA(isA<ApiException>()),
    );
  });
}
