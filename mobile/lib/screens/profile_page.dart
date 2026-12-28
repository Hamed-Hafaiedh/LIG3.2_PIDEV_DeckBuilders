import 'package:flutter/material.dart';

import '../models/developer_models.dart';
import '../services/api_client.dart';
import '../services/developer_service.dart';

/// Consultation et modification du profil professionnel essentiel.
class ProfilePage extends StatefulWidget {
  final DeveloperService service;

  ProfilePage({super.key, DeveloperService? service})
    : service = service ?? DeveloperService();

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  ProfilProfessionnel? _profile;
  List<Competence> _catalog = [];
  final _bio = TextEditingController();
  final _nom = TextEditingController();
  final _prenom = TextEditingController();
  final _adresse = TextEditingController();
  final _ville = TextEditingController();
  final _languages = <String>[];
  final _skills = <String>[];
  bool _editing = false;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    for (final controller in [_bio, _nom, _prenom, _adresse, _ville]) {
      controller.dispose();
    }
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final result = await Future.wait([
        widget.service.getProfile(),
        widget.service.getCompetences(),
      ]);
      _setLoaded(
        result[0] as ProfilProfessionnel,
        result[1] as List<Competence>,
      );
    } on ApiException catch (error) {
      if (error.statusCode != 404) {
        if (mounted) {
          setState(() {
            _loading = false;
            _error = error.message;
          });
        }
        return;
      }
      try {
        final created = await widget.service.createProfile();
        final profile = ProfilProfessionnel.fromJson(created);
        final catalog = await widget.service.getCompetences();
        _setLoaded(profile, catalog, editing: true);
      } on ApiException catch (createError) {
        if (mounted) {
          setState(() {
            _loading = false;
            _error = createError.message;
          });
        }
      }
    }
  }

  void _setLoaded(
    ProfilProfessionnel profile,
    List<Competence> catalog, {
    bool editing = false,
  }) {
    if (!mounted) return;
    _profile = profile;
    _catalog = catalog;
    _bio.text = profile.biography ?? '';
    _nom.text = profile.nom ?? '';
    _prenom.text = profile.prenom ?? '';
    _adresse.text = profile.adresse ?? '';
    _ville.text = profile.ville ?? '';
    _languages
      ..clear()
      ..addAll(profile.languages);
    _skills
      ..clear()
      ..addAll(profile.skills);
    setState(() {
      _loading = false;
      _editing = editing;
    });
  }

  Future<void> _save() async {
    if (_languages.length > 5) {
      _message('Maximum 5 langages principaux.');
      return;
    }
    if (_bio.text.length > 600) {
      _message('La biographie ne doit pas dépasser 600 caractères.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final profile = await widget.service.updateProfile(
        bio: _bio.text,
        languages: _languages,
        skills: _skills,
        nom: _nom.text,
        prenom: _prenom.text,
        adresse: _adresse.text,
        ville: _ville.text,
      );
      _setLoaded(profile, _catalog);
      _message('Profil enregistré.');
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _loading = false;
          _error = error.message;
        });
      }
      _message(error.message);
    }
  }

  void _toggle(List<String> selected, String value, {int? limit}) {
    setState(() {
      if (selected.contains(value)) {
        selected.remove(value);
      } else if (limit == null || selected.length < limit) {
        selected.add(value);
      }
    });
  }

  void _message(String message) {
    if (mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(message)));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading && _profile == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    if (_profile == null) {
      return Scaffold(
        body: Center(child: Text(_error ?? 'Profil indisponible.')),
      );
    }
    return Scaffold(
      appBar: AppBar(
        title: const Text('Profil professionnel'),
        actions: [
          IconButton(
            tooltip: _editing ? 'Annuler' : 'Modifier',
            icon: Icon(_editing ? Icons.close : Icons.edit),
            onPressed: () => setState(() => _editing = !_editing),
          ),
        ],
      ),
      body: _editing ? _editor() : _summary(_profile!),
    );
  }

  Widget _summary(ProfilProfessionnel profile) => ListView(
    padding: const EdgeInsets.all(18),
    children: [
      Text(
        '${profile.prenom ?? ''} ${profile.nom ?? ''}'.trim(),
        style: Theme.of(context).textTheme.headlineSmall,
      ),
      if (profile.email?.isNotEmpty == true) Text(profile.email!),
      const SizedBox(height: 20),
      _section(
        'Biographie',
        profile.biography?.isNotEmpty == true
            ? profile.biography!
            : 'Aucune biographie renseignée.',
      ),
      _chipsSection('Langages principaux', profile.languages),
      _chipsSection('Compétences supplémentaires', profile.skills),
    ],
  );

  Widget _editor() => ListView(
    padding: const EdgeInsets.all(18),
    children: [
      _field(_prenom, 'Prénom'),
      _field(_nom, 'Nom'),
      _field(_adresse, 'Adresse'),
      _field(_ville, 'Ville'),
      TextField(
        controller: _bio,
        maxLength: 600,
        maxLines: 5,
        decoration: const InputDecoration(labelText: 'Biographie'),
      ),
      const SizedBox(height: 12),
      _selector(
        'Langages principaux',
        'Ajouter un langage',
        'LANGAGE',
        _languages,
        5,
      ),
      _selector(
        'Compétences supplémentaires',
        'Ajouter une compétence',
        null,
        _skills,
        null,
      ),
      const SizedBox(height: 18),
      FilledButton.icon(
        onPressed: _loading ? null : _save,
        icon: const Icon(Icons.save_outlined),
        label: Text(_loading ? 'Enregistrement...' : 'Enregistrer'),
      ),
      if (_error != null)
        Padding(
          padding: const EdgeInsets.only(top: 12),
          child: Text(
            _error!,
            style: TextStyle(color: Theme.of(context).colorScheme.error),
          ),
        ),
    ],
  );

  Widget _field(TextEditingController controller, String label) => Padding(
    padding: const EdgeInsets.only(bottom: 12),
    child: TextField(
      controller: controller,
      decoration: InputDecoration(labelText: label),
    ),
  );

  Widget _selector(
    String title,
    String buttonLabel,
    String? type,
    List<String> selected,
    int? limit,
  ) {
    final items = _catalog
        .where((item) => type == null || item.type == type)
        .toList();
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
            Wrap(
              spacing: 8,
              children: selected
                  .map(
                    (item) => InputChip(
                      label: Text(item),
                      onDeleted: () => _toggle(selected, item),
                    ),
                  )
                  .toList(),
            ),
            PopupMenuButton<Competence>(
              key: ValueKey(buttonLabel),
              itemBuilder: (_) => items
                  .where((item) => !selected.contains(item.nom))
                  .map(
                    (item) => PopupMenuItem(value: item, child: Text(item.nom)),
                  )
                  .toList(),
              onSelected: (item) => _toggle(selected, item.nom, limit: limit),
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 8),
                child: Text(
                  buttonLabel,
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.primary,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _section(String title, String value) => Card(
    child: Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          Text(value),
        ],
      ),
    ),
  );

  Widget _chipsSection(String title, List<String> values) => Card(
    child: Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          values.isEmpty
              ? const Text('Aucune compétence renseignée.')
              : Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: values
                      .map((value) => Chip(label: Text(value)))
                      .toList(),
                ),
        ],
      ),
    ),
  );
}
