import 'package:flutter/material.dart';

import '../models/developer_profile.dart';
import '../services/api_client.dart';
import '../services/developer_service.dart';
import 'profile_edit_page.dart';

/// Écran de consultation du profil développeur (DOD-61 / US-M10).
class ProfilePage extends StatefulWidget {
  final DeveloperService developerService;

  ProfilePage({super.key, DeveloperService? developerService})
    : developerService = developerService ?? DeveloperService();

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  DeveloperProfile? _profile;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final profile = await widget.developerService.getMonProfil();
      if (mounted) setState(() => _profile = profile);
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Impossible de charger le profil.');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _openEditPage() async {
    final profile = _profile;
    if (profile == null) return;

    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => ProfileEditPage(
          initialProfile: profile,
          developerService: widget.developerService,
        ),
      ),
    );

    if (mounted) {
      await _loadProfile();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Mon profil'),
        actions: [
          if (!_loading && _error == null && _profile != null)
            IconButton(
              onPressed: _openEditPage,
              icon: const Icon(Icons.edit_outlined),
              tooltip: 'Modifier mon profil',
            ),
        ],
      ),
      body: SafeArea(child: _buildBody()),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 56, color: Colors.red),
              const SizedBox(height: 12),
              Text(_error!, textAlign: TextAlign.center),
              const SizedBox(height: 16),
              FilledButton.icon(
                onPressed: _loadProfile,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      );
    }

    final profile =
        _profile ??
        const DeveloperProfile(
          biographie: '',
          langagesPrincipaux: [],
          competencesSupplementaires: [],
        );

    return ListView(
      padding: const EdgeInsets.all(24),
      children: [
        const Text(
          'Profil développeur',
          style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 8),
        const Text('Voici les informations de votre profil professionnel.'),
        const SizedBox(height: 20),
        _ProfileSection(
          title: 'Biographie',
          icon: Icons.description_outlined,
          child: profile.biographie.trim().isEmpty
              ? const Text('Aucune biographie renseignée.')
              : Text(profile.biographie),
        ),
        const SizedBox(height: 16),
        _ProfileSection(
          title: 'Langages principaux',
          icon: Icons.code,
          child: profile.langagesPrincipaux.isEmpty
              ? const Text('Aucun langage principal sélectionné.')
              : Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final langage in profile.langagesPrincipaux)
                      Chip(label: Text(langage)),
                  ],
                ),
        ),
        const SizedBox(height: 16),
        _ProfileSection(
          title: 'Compétences supplémentaires',
          icon: Icons.extension_outlined,
          child: profile.competencesSupplementaires.isEmpty
              ? const Text('Aucune compétence supplémentaire sélectionnée.')
              : Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final competence in profile.competencesSupplementaires)
                      Chip(label: Text(competence)),
                  ],
                ),
        ),
      ],
    );
  }
}

class _ProfileSection extends StatelessWidget {
  final String title;
  final IconData icon;
  final Widget child;

  const _ProfileSection({
    required this.title,
    required this.icon,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, color: Theme.of(context).colorScheme.primary),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    title,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            child,
          ],
        ),
      ),
    );
  }
}
