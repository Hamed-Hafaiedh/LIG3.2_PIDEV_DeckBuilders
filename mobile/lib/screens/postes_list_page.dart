import 'package:flutter/material.dart';

import '../models/poste.dart';
import '../models/user.dart';
import '../services/api_client.dart';
import '../services/poste_service.dart';
import 'poste_detail_page.dart';

class PostesListPage extends StatefulWidget {
  final User user;
  final PosteService? posteService;

  const PostesListPage({
    super.key,
    required this.user,
    this.posteService,
  });

  @override
  State<PostesListPage> createState() => _PostesListPageState();
}

class _PostesListPageState extends State<PostesListPage> {
  late final PosteService _posteService;
  final _searchController = TextEditingController();
  List<PosteResume> _postes = [];
  String? _error;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _posteService = widget.posteService ?? PosteService();
    _loadPostes();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadPostes() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final postes = await _posteService.getPostes(
        titre: _searchController.text,
      );
      if (!mounted) return;
      setState(() {
        _postes = postes;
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
        _error = 'Impossible de charger les offres de poste.';
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Offres de poste')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Rechercher un poste...',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: IconButton(
                  icon: const Icon(Icons.arrow_forward),
                  onPressed: _loadPostes,
                  tooltip: 'Rechercher',
                ),
                border: const OutlineInputBorder(),
              ),
              onSubmitted: (_) => _loadPostes(),
            ),
          ),
          Expanded(child: _buildList(context)),
        ],
      ),
    );
  }

  Widget _buildList(BuildContext context) {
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
                onPressed: _loadPostes,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      );
    }

    if (_postes.isEmpty) {
      return const Center(
        child: Text('Aucun poste disponible pour le moment.'),
      );
    }

    return RefreshIndicator(
      onRefresh: _loadPostes,
      child: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: _postes.length,
        separatorBuilder: (context, index) => const SizedBox(height: 10),
        itemBuilder: (context, index) {
          final poste = _postes[index];
          return Card(
            child: InkWell(
              borderRadius: BorderRadius.circular(12),
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => PosteDetailPage(
                      posteId: poste.id,
                      user: widget.user,
                      initialTitre: poste.titre,
                      posteService: _posteService,
                    ),
                  ),
                );
              },
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            poste.titre,
                            style: Theme.of(context)
                                .textTheme
                                .titleMedium
                                ?.copyWith(fontWeight: FontWeight.bold),
                          ),
                        ),
                        const Icon(Icons.chevron_right),
                      ],
                    ),
                    if (poste.organisationNom != null &&
                        poste.organisationNom!.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        poste.organisationNom!,
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ],
                    if (poste.competences.isNotEmpty) ...[
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: [
                          for (final skill in poste.competences.take(5))
                            Chip(
                              label: Text(
                                skill,
                                style: const TextStyle(fontSize: 12),
                              ),
                              visualDensity: VisualDensity.compact,
                            ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}