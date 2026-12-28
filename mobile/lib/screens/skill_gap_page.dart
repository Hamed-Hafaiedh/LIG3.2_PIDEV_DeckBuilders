import 'package:flutter/material.dart';

import '../models/skill_gap.dart';
import '../services/api_client.dart';
import '../services/poste_service.dart';
import '../widgets/skill_gap_radar_chart.dart';

class SkillGapPage extends StatefulWidget {
  final String posteId;
  final String posteTitre;
  final PosteService? posteService;

  const SkillGapPage({
    super.key,
    required this.posteId,
    required this.posteTitre,
    this.posteService,
  });

  @override
  State<SkillGapPage> createState() => _SkillGapPageState();
}

class _SkillGapPageState extends State<SkillGapPage> {
  late final PosteService _posteService;
  SkillGap? _skillGap;
  String? _error;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _posteService = widget.posteService ?? PosteService();
    _loadSkillGap();
  }

  Future<void> _loadSkillGap() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final result = await _posteService.getSkillGap(widget.posteId);
      if (!mounted) return;
      setState(() {
        _skillGap = result;
        _loading = false;
      });
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.message;
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _error = 'Impossible de charger votre analyse Skill Gap.';
        _loading = false;
      });
    }
  }

  Color _scoreColor(int percentage) {
    if (percentage >= 75) return const Color(0xFF059669);
    if (percentage >= 40) return const Color(0xFFD97706);
    return const Color(0xFFDC2626);
  }

  String _scoreLabel(int percentage) {
    if (percentage >= 75) return 'Très bonne adéquation';
    if (percentage >= 40) return 'Correspondance partielle';
    return 'Écart important à combler';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Analyse Skill Gap')),
      body: _buildBody(context),
    );
  }

  Widget _buildBody(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.error_outline, size: 48, color: Colors.red),
              const SizedBox(height: 12),
              Text(_error!, textAlign: TextAlign.center),
              const SizedBox(height: 16),
              FilledButton.icon(
                onPressed: _loadSkillGap,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      );
    }

    final data = _skillGap!;
    final percentage = data.pourcentageCorrespondance.clamp(0, 100);
    final scoreColor = _scoreColor(percentage);

    return RefreshIndicator(
      onRefresh: _loadSkillGap,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            widget.posteTitre,
            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Row(
                children: [
                  SizedBox(
                    width: 88,
                    height: 88,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        CircularProgressIndicator(
                          value: percentage / 100,
                          strokeWidth: 9,
                          backgroundColor:
                              const Color.fromARGB(35, 100, 116, 139),
                          valueColor: AlwaysStoppedAnimation<Color>(scoreColor),
                        ),
                        Center(
                          child: Text(
                            '$percentage%',
                            style: TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                              color: scoreColor,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 20),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Correspondance globale',
                          style: Theme.of(context)
                              .textTheme
                              .titleMedium
                              ?.copyWith(fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          _scoreLabel(percentage),
                          style: TextStyle(
                            color: scoreColor,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${data.nombreCompetencesPossedees} / ${data.nombreExigences} compétence(s) maîtrisée(s)',
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Comparaison radar',
                    style: Theme.of(context)
                        .textTheme
                        .titleMedium
                        ?.copyWith(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Comparaison entre les exigences du poste et votre profil',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  const SizedBox(height: 12),
                  SkillGapRadarChart(skillGap: data),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(
                        Icons.warning_amber_rounded,
                        color: Color(0xFFDC2626),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Compétences manquantes (${data.competencesManquantes.length})',
                          style: Theme.of(context)
                              .textTheme
                              .titleMedium
                              ?.copyWith(fontWeight: FontWeight.bold),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  if (data.competencesManquantes.isEmpty)
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color.fromARGB(25, 5, 150, 105),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.check_circle, color: Color(0xFF059669)),
                          SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              'Aucune compétence manquante ! Votre profil couvre toutes les exigences de ce poste.',
                            ),
                          ),
                        ],
                      ),
                    )
                  else
                    for (final item in data.competencesManquantes)
                      _MissingSkillTile(item: item),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(
                        Icons.check_circle_outline,
                        color: Color(0xFF059669),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Compétences acquises (${data.competencesCorrespondantes.length})',
                          style: Theme.of(context)
                              .textTheme
                              .titleMedium
                              ?.copyWith(fontWeight: FontWeight.bold),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  if (data.competencesCorrespondantes.isEmpty)
                    const Text(
                      'Aucune compétence de ce poste ne figure encore sur votre profil.',
                    )
                  else
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final item in data.competencesCorrespondantes)
                          Chip(
                            avatar: const Icon(
                              Icons.check,
                              size: 16,
                              color: Color(0xFF059669),
                            ),
                            label: Text(item.competence),
                            backgroundColor:
                                const Color.fromARGB(25, 5, 150, 105),
                          ),
                      ],
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _MissingSkillTile extends StatelessWidget {
  final SkillGapItem item;

  const _MissingSkillTile({required this.item});

  @override
  Widget build(BuildContext context) {
    final isObligatoire = item.isObligatoire;
    final badgeColor =
        isObligatoire ? const Color(0xFFDC2626) : const Color(0xFF475569);
    final badgeBg = isObligatoire
        ? const Color.fromARGB(25, 220, 38, 38)
        : const Color.fromARGB(25, 71, 85, 105);

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        border: Border.all(color: const Color.fromARGB(40, 148, 163, 184)),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        children: [
          Icon(
            isObligatoire ? Icons.priority_high : Icons.add_circle_outline,
            color: badgeColor,
            size: 20,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.competence,
                  style: const TextStyle(fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 2),
                Text(
                  'Poids : ${item.poids}',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: badgeBg,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              isObligatoire ? 'Obligatoire' : 'Souhaitée',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: badgeColor,
              ),
            ),
          ),
        ],
      ),
    );
  }
}