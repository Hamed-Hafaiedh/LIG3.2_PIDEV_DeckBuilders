import 'package:flutter/material.dart';

import '../models/competence.dart';
import '../models/developer_profile.dart';
import '../services/api_client.dart';
import '../services/developer_service.dart';

/// Écran de modification du profil développeur (DOD-62 / US-M11).
class ProfileEditPage extends StatefulWidget {
  static const int maxLangagesPrincipaux = 5;
  static const int maxBiographieLength = 500;

  final DeveloperProfile initialProfile;
  final DeveloperService developerService;

  ProfileEditPage({
    super.key,
    required this.initialProfile,
    DeveloperService? developerService,
  }) : developerService = developerService ?? DeveloperService();

  @override
  State<ProfileEditPage> createState() => _ProfileEditPageState();
}

class _ProfileEditPageState extends State<ProfileEditPage> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _biographie;
  late List<String> _langagesPrincipaux;
  late List<String> _competencesSupplementaires;

  List<Competence> _catalogue = [];
  bool _loadingCatalogue = true;
  bool _saving = false;
  bool _saved = false;
  String? _loadError;
  String? _error;
  String? _success;

  @override
  void initState() {
    super.initState();
    _biographie = TextEditingController(text: widget.initialProfile.biographie);
    _langagesPrincipaux = List<String>.from(
      widget.initialProfile.langagesPrincipaux,
    );
    _competencesSupplementaires = List<String>.from(
      widget.initialProfile.competencesSupplementaires,
    );
    _loadCatalogue();
  }

  @override
  void dispose() {
    _biographie.dispose();
    super.dispose();
  }

  Future<void> _loadCatalogue() async {
    setState(() {
      _loadingCatalogue = true;
      _loadError = null;
    });

    try {
      final catalogue = await widget.developerService.getCatalogueCompetences();
      if (mounted) setState(() => _catalogue = catalogue);
    } on ApiException catch (error) {
      if (mounted) setState(() => _loadError = error.message);
    } catch (_) {
      if (mounted) {
        setState(
          () => _loadError =
              'Impossible de charger le catalogue des compétences.',
        );
      }
    } finally {
      if (mounted) setState(() => _loadingCatalogue = false);
    }
  }

  List<Competence> get _langagesDisponibles {
    return _catalogue
        .where(
          (competence) =>
              competence.estLangage &&
              !_langagesPrincipaux.contains(competence.nom),
        )
        .toList();
  }

  List<Competence> get _competencesDisponibles {
    return _catalogue
        .where(
          (competence) =>
              !_langagesPrincipaux.contains(competence.nom) &&
              !_competencesSupplementaires.contains(competence.nom),
        )
        .toList();
  }

  void _toggleLangage(String nom) {
    setState(() {
      _error = null;
      _success = null;

      if (_langagesPrincipaux.contains(nom)) {
        _langagesPrincipaux.remove(nom);
        return;
      }

      if (_langagesPrincipaux.length >= ProfileEditPage.maxLangagesPrincipaux) {
        _error =
            'Vous pouvez sélectionner au maximum ${ProfileEditPage.maxLangagesPrincipaux} langages principaux.';
        return;
      }

      _langagesPrincipaux.add(nom);
      // Un langage principal ne doit pas être aussi une compétence supplémentaire.
      _competencesSupplementaires.remove(nom);
    });
  }

  void _toggleCompetence(String nom) {
    setState(() {
      _error = null;
      _success = null;

      if (_competencesSupplementaires.contains(nom)) {
        _competencesSupplementaires.remove(nom);
      } else {
        _competencesSupplementaires.add(nom);
      }
    });
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    if (_langagesPrincipaux.length > ProfileEditPage.maxLangagesPrincipaux) {
      setState(
        () => _error =
            'Vous pouvez sélectionner au maximum ${ProfileEditPage.maxLangagesPrincipaux} langages principaux.',
      );
      return;
    }

    setState(() {
      _saving = true;
      _error = null;
      _success = null;
    });

    try {
      await widget.developerService.updateMonProfil(
        biographie: _biographie.text,
        langagesPrincipaux: List<String>.from(_langagesPrincipaux),
        competencesSupplementaires: List<String>.from(
          _competencesSupplementaires,
        ),
      );
      if (!mounted) return;
      setState(() {
        _saved = true;
        _success = 'Profil modifié avec succès.';
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Impossible de contacter le serveur.');
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _goBack() {
    Navigator.pop(context, _saved);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          onPressed: _saving ? null : _goBack,
          icon: const Icon(Icons.arrow_back),
          tooltip: 'Retour',
        ),
        title: const Text('Modifier mon profil'),
      ),
      body: SafeArea(child: _buildBody()),
    );
  }

  Widget _buildBody() {
    if (_loadingCatalogue) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_loadError != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 56, color: Colors.red),
              const SizedBox(height: 12),
              Text(_loadError!, textAlign: TextAlign.center),
              const SizedBox(height: 16),
              FilledButton.icon(
                onPressed: _loadCatalogue,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
              ),
            ],
          ),
        ),
      );
    }

    return Form(
      key: _formKey,
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          if (_success != null) ...[
            _MessageBox(message: _success!, success: true),
            const SizedBox(height: 12),
          ],
          if (_error != null) ...[
            _MessageBox(message: _error!),
            const SizedBox(height: 12),
          ],
          TextFormField(
            controller: _biographie,
            maxLines: 5,
            maxLength: ProfileEditPage.maxBiographieLength,
            decoration: const InputDecoration(
              labelText: 'Biographie',
              hintText: 'Présentez votre parcours et vos objectifs…',
              border: OutlineInputBorder(),
              alignLabelWithHint: true,
            ),
            validator: (value) {
              if (value != null &&
                  value.length > ProfileEditPage.maxBiographieLength) {
                return 'La biographie ne doit pas dépasser ${ProfileEditPage.maxBiographieLength} caractères.';
              }
              return null;
            },
          ),
          const SizedBox(height: 12),
          _sectionTitle(
            'Langages principaux',
            '${_langagesPrincipaux.length} / ${ProfileEditPage.maxLangagesPrincipaux} sélectionnés',
          ),
          const SizedBox(height: 8),
          if (_langagesPrincipaux.isEmpty)
            const Text('Aucun langage principal sélectionné.')
          else
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final langage in _langagesPrincipaux)
                  InputChip(
                    label: Text(langage),
                    onDeleted: _saving ? null : () => _toggleLangage(langage),
                    deleteButtonTooltipMessage: 'Retirer $langage',
                  ),
              ],
            ),
          const SizedBox(height: 12),
          if (_langagesDisponibles.isEmpty)
            const Text('Aucun langage disponible dans le catalogue.')
          else
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final competence in _langagesDisponibles)
                  FilterChip(
                    label: Text(competence.nom),
                    selected: false,
                    onSelected: _saving
                        ? null
                        : (_) => _toggleLangage(competence.nom),
                  ),
              ],
            ),
          const SizedBox(height: 20),
          _sectionTitle(
            'Compétences supplémentaires',
            '${_competencesSupplementaires.length} sélectionnée(s)',
          ),
          const SizedBox(height: 8),
          if (_competencesSupplementaires.isEmpty)
            const Text('Aucune compétence supplémentaire sélectionnée.')
          else
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final competence in _competencesSupplementaires)
                  InputChip(
                    label: Text(competence),
                    onDeleted: _saving
                        ? null
                        : () => _toggleCompetence(competence),
                    deleteButtonTooltipMessage: 'Retirer $competence',
                  ),
              ],
            ),
          const SizedBox(height: 12),
          if (_competencesDisponibles.isEmpty)
            const Text('Aucune compétence disponible dans le catalogue.')
          else
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final competence in _competencesDisponibles)
                  FilterChip(
                    label: Text(
                      '${competence.nom} (${competence.libelleType})',
                    ),
                    selected: false,
                    onSelected: _saving
                        ? null
                        : (_) => _toggleCompetence(competence.nom),
                  ),
              ],
            ),
          const SizedBox(height: 24),
          FilledButton(
            onPressed: _saving ? null : _save,
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: _saving
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Text('Enregistrer les modifications'),
            ),
          ),
          if (_saved) ...[
            const SizedBox(height: 12),
            OutlinedButton(
              onPressed: _goBack,
              child: const Text('Retour au profil'),
            ),
          ],
        ],
      ),
    );
  }

  Widget _sectionTitle(String title, String counter) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Expanded(
          child: Text(
            title,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
        ),
        Text(counter, style: const TextStyle(fontSize: 12)),
      ],
    );
  }
}

class _MessageBox extends StatelessWidget {
  final String message;
  final bool success;

  const _MessageBox({required this.message, this.success = false});

  @override
  Widget build(BuildContext context) {
    final color = success ? Colors.green : Colors.red;
    return Container(
      padding: const EdgeInsets.all(12),
      color: color.withAlpha(25),
      child: Text(message, style: TextStyle(color: color)),
    );
  }
}
