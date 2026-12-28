import 'package:flutter/material.dart';

import '../models/poste.dart';
import '../models/user.dart';
import '../services/api_client.dart';
import '../services/poste_service.dart';
import 'skill_gap_page.dart';

class PosteDetailPage extends StatefulWidget {
  final String posteId;
  final User user;
  final String? initialTitre;
  final PosteService? posteService;

  const PosteDetailPage({
    super.key,
    required this.posteId,
    required this.user,
    this.initialTitre,
    this.posteService,
  });

  @override
  State<PosteDetailPage> createState() => _PosteDetailPageState();
}

class _PosteDetailPageState extends State<PosteDetailPage> {
  late final PosteService _posteService;
  PosteDetail? _poste;
  String? _error;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _posteService = widget.posteService ?? PosteService();
    _loadDetail();
  }

  Future<void> _loadDetail() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final detail = await _posteService.getPosteDetail(widget.posteId);
      if (!mounted) return;
      setState(() {
        _poste = detail;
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
        _error = 'Impossible de charger la fiche du poste.';
        _loading = false;
      });
    }
  }

  bool get _isDeveloppeur {
    final role = widget.user.role.toUpperCase();
    return role.isEmpty || role.contains('DEV');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_poste?.titre ?? widget.initialTitre ?? 'Fiche de poste'),
      ),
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
                onPressed: _loadDetail,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      );
    }

    final poste = _poste!;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          poste.titre,
          style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.bold,
              ),
        ),
        if (poste.organisationNom != null &&
            poste.organisationNom!.isNotEmpty) ...[
          const SizedBox(height: 6),
          Row(
            children: [
              const Icon(Icons.business, size: 18, color: Colors.indigo),
              const SizedBox(width: 6),
              Text(
                poste.organisationNom!,
                style: Theme.of(context).textTheme.titleSmall,
              ),
            ],
          ),
        ],
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            if (poste.typeContrat != null && poste.typeContrat!.isNotEmpty)
              Chip(
                avatar: const Icon(Icons.badge_outlined, size: 16),
                label: Text(poste.typeContrat!),
              ),
            if (poste.localisation != null && poste.localisation!.isNotEmpty)
              Chip(
                avatar: const Icon(Icons.location_on_outlined, size: 16),
                label: Text(poste.localisation!),
              ),
            if (poste.teletravail)
              const Chip(
                avatar: Icon(Icons.home_work_outlined, size: 16),
                label: Text('Télétravail'),
              ),
          ],
        ),
        const SizedBox(height: 16),
        if (_isDeveloppeur) ...[
          SizedBox(
            width: double.infinity,
            child: FilledButton.icon(
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => SkillGapPage(
                      posteId: poste.id,
                      posteTitre: poste.titre,
                      posteService: _posteService,
                    ),
                  ),
                );
              },
              icon: const Icon(Icons.radar),
              label: const Text('Consulter mon Skill Gap'),
              style: FilledButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
            ),
          ),
          const SizedBox(height: 20),
        ],
        Text(
          'Description',
          style: Theme.of(context)
              .textTheme
              .titleMedium
              ?.copyWith(fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        Text(
          poste.description.isEmpty
              ? 'Aucune description renseignée.'
              : poste.description,
          style: Theme.of(context).textTheme.bodyMedium,
        ),
        const SizedBox(height: 20),
        Text(
          'Compétences requises (${poste.exigences.length})',
          style: Theme.of(context)
              .textTheme
              .titleMedium
              ?.copyWith(fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        if (poste.exigences.isEmpty)
          const Text('Aucune exigence spécifiée pour ce poste.')
        else
          for (final ex in poste.exigences)
            Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                leading: Icon(
                  ex.isObligatoire ? Icons.star : Icons.star_border,
                  color: ex.isObligatoire ? Colors.indigo : Colors.grey,
                ),
                title: Text(ex.competence),
                subtitle: Text('Poids : ${ex.poids}'),
                trailing: Text(
                  ex.isObligatoire ? 'Obligatoire' : 'Souhaitée',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: ex.isObligatoire ? Colors.indigo : Colors.grey[700],
                  ),
                ),
              ),
            ),
      ],
    );
  }
}