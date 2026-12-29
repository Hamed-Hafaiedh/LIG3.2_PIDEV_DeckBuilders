import 'package:flutter/material.dart';

import '../models/matching_result.dart';
import '../services/matching_service.dart';

class MatchingCard extends StatefulWidget {
  final String posteId;
  final MatchingService? service;

  const MatchingCard({
    super.key,
    required this.posteId,
    this.service,
  });

  @override
  State<MatchingCard> createState() => _MatchingCardState();
}

class _MatchingCardState extends State<MatchingCard> {
  late Future<MatchingResult> _matching;

  @override
  void initState() {
    super.initState();
    _matching = _chargerMatching();
  }

  @override
  void didUpdateWidget(covariant MatchingCard oldWidget) {
    super.didUpdateWidget(oldWidget);

    if (oldWidget.posteId != widget.posteId ||
        oldWidget.service != widget.service) {
      _matching = _chargerMatching();
    }
  }

  Future<MatchingResult> _chargerMatching() {
    final service = widget.service ?? MatchingService();
    return service.getMatching(widget.posteId);
  }

  void _recharger() {
    setState(() {
      _matching = _chargerMatching();
    });
  }

  Color _couleurMatching(int pourcentage) {
    if (pourcentage >= 75) {
      return Colors.green;
    }

    if (pourcentage >= 50) {
      return Colors.orange;
    }

    return Colors.red;
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.all(12),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: FutureBuilder<MatchingResult>(
          future: _matching,
          builder: (context, snapshot) {
            if (snapshot.connectionState ==
                ConnectionState.waiting) {
              return const Center(
                child: CircularProgressIndicator(),
              );
            }

            if (snapshot.hasError || !snapshot.hasData) {
              return Column(
                children: [
                  const Icon(
                    Icons.error_outline,
                    color: Colors.red,
                    size: 40,
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Impossible de charger le matching.',
                  ),
                  TextButton(
                    onPressed: _recharger,
                    child: const Text('Réessayer'),
                  ),
                ],
              );
            }

            final resultat = snapshot.data!;

            if (!resultat.profilComplet) {
              return Column(
                children: [
                  const Icon(
                    Icons.info_outline,
                    color: Colors.orange,
                    size: 40,
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Profil incomplet',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    resultat.message,
                    textAlign: TextAlign.center,
                  ),
                  TextButton(
                    onPressed: _recharger,
                    child: const Text('Actualiser'),
                  ),
                ],
              );
            }

            final pourcentage =
                resultat.pourcentage.clamp(0, 100).toInt();

            final couleur =
                _couleurMatching(pourcentage);

            final acquises = resultat.details
                .where((item) => item.acquise)
                .length;

            return Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Votre matching',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                  ),
                ),

                const SizedBox(height: 24),

                Center(
                  child: SizedBox(
                    width: 140,
                    height: 140,
                    child: Stack(
                      alignment: Alignment.center,
                      children: [
                        SizedBox.expand(
                          child: CircularProgressIndicator(
                            value: pourcentage / 100,
                            strokeWidth: 12,
                            color: couleur,
                            backgroundColor: Colors.grey.shade200,
                          ),
                        ),
                        Text(
                          '$pourcentage%',
                          style: TextStyle(
                            fontSize: 32,
                            fontWeight: FontWeight.bold,
                            color: couleur,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 20),

                Text(
                  '$acquises compétence(s) acquise(s) '
                  'sur ${resultat.details.length}',
                  textAlign: TextAlign.center,
                ),

                const SizedBox(height: 20),
                const Divider(),

                const Text(
                  'Détail des compétences',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),

                const SizedBox(height: 12),

                if (resultat.details.isEmpty)
                  const Text(
                    'Aucune compétence exigée pour ce poste.',
                  ),

                ...resultat.details.map(
                  (competence) => ListTile(
                    contentPadding: EdgeInsets.zero,
                    leading: Icon(
                      competence.acquise
                          ? Icons.check_circle
                          : Icons.cancel,
                      color: competence.acquise
                          ? Colors.green
                          : Colors.red,
                    ),
                    title: Text(competence.competence),
                    subtitle: Text(
                      'Poids : ${competence.poids}'
                      '${competence.statut.isNotEmpty ? ' • ${competence.statut}' : ''}',
                    ),
                    trailing: Text(
                      competence.acquise
                          ? 'Acquise'
                          : 'Manquante',
                      style: TextStyle(
                        color: competence.acquise
                            ? Colors.green
                            : Colors.red,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),

                const Divider(),

                if (resultat.dateCalcul != null)
                  Text(
                    'Calculé le : '
                    '${resultat.dateCalcul!.day}/'
                    '${resultat.dateCalcul!.month}/'
                    '${resultat.dateCalcul!.year}',
                    textAlign: TextAlign.center,
                    style: const TextStyle(fontSize: 12),
                  ),

                TextButton.icon(
                  onPressed: _recharger,
                  icon: const Icon(Icons.refresh),
                  label: const Text('Actualiser le matching'),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}