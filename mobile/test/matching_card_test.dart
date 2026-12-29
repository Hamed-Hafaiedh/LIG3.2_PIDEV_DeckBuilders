import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:mobile/models/matching_result.dart';
import 'package:mobile/services/matching_service.dart';
import 'package:mobile/widgets/matching_card.dart';

class FakeMatchingService extends MatchingService {
  final MatchingResult resultat;

  FakeMatchingService(this.resultat);

  @override
  Future<MatchingResult> getMatching(String posteId) async {
    return resultat;
  }
}

void main() {
  for (final pourcentage in [0, 80, 100]) {
    testWidgets(
      'Affichage du matching $pourcentage%',
      (tester) async {
        final service = FakeMatchingService(
          MatchingResult(
            pourcentage: pourcentage,
            dateCalcul: DateTime(2026, 12, 27),
            profilComplet: true,
            message: 'Matching calculé',
            details: const [],
          ),
        );

        await tester.pumpWidget(
          MaterialApp(
            home: Scaffold(
              body: SingleChildScrollView(
                child: MatchingCard(
                  posteId: 'poste-1',
                  service: service,
                ),
              ),
            ),
          ),
        );

        await tester.pumpAndSettle();

        expect(
          find.text('$pourcentage%'),
          findsOneWidget,
        );

        expect(
          find.text('Votre matching'),
          findsOneWidget,
        );
      },
    );
  }

  testWidgets('Affichage profil incomplet', (tester) async {
    final service = FakeMatchingService(
      const MatchingResult(
        pourcentage: 0,
        dateCalcul: null,
        profilComplet: false,
        message: 'Complétez votre profil.',
        details: [],
      ),
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: MatchingCard(
            posteId: 'poste-1',
            service: service,
          ),
        ),
      ),
    );

    await tester.pumpAndSettle();

    expect(find.text('Profil incomplet'), findsOneWidget);
    expect(find.text('Complétez votre profil.'), findsOneWidget);
    expect(find.text('0%'), findsNothing);
  });
}