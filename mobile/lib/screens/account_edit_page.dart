import 'package:flutter/material.dart';

import '../models/user.dart';
import '../services/api_client.dart';
import '../services/developer_service.dart';

class AccountEditPage extends StatefulWidget {
  final Utilisateur user;
  final DeveloperService service;

  AccountEditPage({super.key, required this.user, DeveloperService? service})
    : service = service ?? DeveloperService();

  @override
  State<AccountEditPage> createState() => _AccountEditPageState();
}

class _AccountEditPageState extends State<AccountEditPage> {
  final _formKey = GlobalKey<FormState>();
  late final _nom = TextEditingController(text: widget.user.nom ?? '');
  late final _prenom = TextEditingController(text: widget.user.prenom ?? '');
  late final _adresse = TextEditingController(text: widget.user.adresse ?? '');
  late final _ville = TextEditingController(text: widget.user.ville ?? '');
  bool _loading = false;
  String? _message;

  @override
  void dispose() {
    _nom.dispose();
    _prenom.dispose();
    _adresse.dispose();
    _ville.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _message = null;
    });
    try {
      await widget.service.updateAccount(
        nom: _nom.text,
        prenom: _prenom.text,
        adresse: _adresse.text,
        ville: _ville.text,
      );
      if (!mounted) return;
      setState(() {
        _loading = false;
        _message = 'Compte modifié avec succès.';
      });
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _loading = false;
          _message = error.message;
        });
      }
    }
  }

  Widget _field(TextEditingController controller, String label) => Padding(
    padding: const EdgeInsets.only(bottom: 14),
    child: TextFormField(
      controller: controller,
      decoration: InputDecoration(
        labelText: label,
        border: const OutlineInputBorder(),
      ),
      validator: (value) =>
          value == null || value.trim().isEmpty ? '$label est requis.' : null,
    ),
  );

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Modifier mon compte')),
    body: SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_message != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child: Text(
                  _message!,
                  style: TextStyle(
                    color: _message!.contains('succès')
                        ? Colors.green
                        : Colors.red,
                  ),
                ),
              ),
            _field(_nom, 'Nom'),
            _field(_prenom, 'Prénom'),
            _field(_adresse, 'Adresse'),
            _field(_ville, 'Ville'),
            FilledButton(
              onPressed: _loading ? null : _save,
              child: _loading
                  ? const CircularProgressIndicator()
                  : const Text('Enregistrer'),
            ),
          ],
        ),
      ),
    ),
  );
}
