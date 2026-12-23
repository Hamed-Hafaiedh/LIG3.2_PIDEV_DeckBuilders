import 'package:flutter/material.dart';

import '../services/api_client.dart';
import '../services/profile_service.dart';

const int maxBiographieLength = 500;

class BiographiePage extends StatefulWidget {
  final ProfileService? profileService;

  const BiographiePage({super.key, this.profileService});

  @override
  State<BiographiePage> createState() => _BiographiePageState();
}

class _BiographiePageState extends State<BiographiePage> {
  late final ProfileService _profileService;
  final _controller = TextEditingController();

  String _initialBio = '';
  bool _loading = true;
  bool _saving = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _profileService = widget.profileService ?? ProfileService();
    _loadBiographie();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _loadBiographie() async {
    try {
      final bio = await _profileService.getBiographie();
      if (!mounted) return;
      setState(() {
        _initialBio = bio;
        _controller.text = bio;
        _errorMessage = null;
        _loading = false;
      });
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _errorMessage = e.message;
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _errorMessage = 'Impossible de charger votre biographie.';
        _loading = false;
      });
    }
  }

  Future<void> _saveBiographie() async {
    final bio = _controller.text;
    if (bio.length > maxBiographieLength) {
      setState(() {
        _errorMessage =
            'La biographie ne doit pas dépasser $maxBiographieLength caractères.';
      });
      return;
    }

    setState(() {
      _saving = true;
      _errorMessage = null;
    });

    try {
      final updated = await _profileService.updateBiographie(bio);
      if (!mounted) return;
      setState(() {
        _initialBio = updated;
        _controller.text = updated;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Votre biographie a été enregistrée.'),
          backgroundColor: Colors.green,
        ),
      );
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _errorMessage = e.message);
    } catch (_) {
      if (!mounted) return;
      setState(() => _errorMessage = 'Impossible d’enregistrer la biographie.');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _resetBiographie() {
    setState(() {
      _controller.text = _initialBio;
      _errorMessage = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    final charCount = _controller.text.length;
    final isOverLimit = charCount > maxBiographieLength;
    final hasChanges = _controller.text != _initialBio;

    return Scaffold(
      appBar: AppBar(title: const Text('Ma biographie')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    'Biographie professionnelle',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'Présentez votre parcours, vos expériences et vos objectifs.',
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: Colors.grey.shade600,
                        ),
                  ),
                  const SizedBox(height: 16),
                  if (_errorMessage != null) ...[
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.red.shade50,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: Colors.red.shade200),
                      ),
                      child: Text(
                        _errorMessage!,
                        style: TextStyle(color: Colors.red.shade800),
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                  TextField(
                    controller: _controller,
                    minLines: 5,
                    maxLines: 10,
                    keyboardType: TextInputType.multiline,
                    textInputAction: TextInputAction.newline,
                    enabled: !_saving,
                    onChanged: (_) => setState(() {
                      if (_errorMessage != null) _errorMessage = null;
                    }),
                    decoration: InputDecoration(
                      hintText:
                          'Décrivez votre expérience, vos projets et ce que vous recherchez…',
                      alignLabelWithHint: true,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      errorText: isOverLimit
                          ? 'Limite dépassée de ${charCount - maxBiographieLength} caractère(s).'
                          : null,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Align(
                    alignment: Alignment.centerRight,
                    child: Text(
                      '$charCount / $maxBiographieLength caractères',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: isOverLimit ? Colors.red : Colors.grey.shade600,
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                  FilledButton.icon(
                    onPressed: (_saving || isOverLimit) ? null : _saveBiographie,
                    icon: _saving
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : const Icon(Icons.save_outlined),
                    label: Text(_saving ? 'Enregistrement…' : 'Enregistrer'),
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton(
                    onPressed: (_saving || !hasChanges) ? null : _resetBiographie,
                    child: const Text('Annuler'),
                  ),
                ],
              ),
            ),
    );
  }
}