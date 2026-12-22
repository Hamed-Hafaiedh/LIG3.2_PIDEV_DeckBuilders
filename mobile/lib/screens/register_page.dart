import 'package:flutter/material.dart';

import '../services/api_client.dart';
import '../services/auth_service.dart';
import 'login_page.dart';

class RegisterPage extends StatefulWidget {
  final AuthService authService;

  RegisterPage({super.key, AuthService? authService})
      : authService = authService ?? AuthService();

  @override
  State<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends State<RegisterPage> {
  final _formKey = GlobalKey<FormState>();
  final _nom = TextEditingController();
  final _prenom = TextEditingController();
  final _email = TextEditingController();
  final _adresse = TextEditingController();
  final _ville = TextEditingController();
  final _password = TextEditingController();
  final _confirmation = TextEditingController();
  bool _loading = false;
  bool _showPassword = false;
  bool _showConfirmation = false;
  String? _error;

  @override
  void dispose() {
    for (final controller in [
      _nom,
      _prenom,
      _email,
      _adresse,
      _ville,
      _password,
      _confirmation,
    ]) {
      controller.dispose();
    }
    super.dispose();
  }

  String? _required(String? value, String label) {
    return value == null || value.trim().isEmpty ? '$label est requis.' : null;
  }

  Future<void> _register() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      await widget.authService.registerDeveloper(
        nom: _nom.text,
        prenom: _prenom.text,
        email: _email.text,
        adresse: _adresse.text,
        ville: _ville.text,
        password: _password.text,
      );
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => LoginPage(
            successMessage: 'Compte créé avec succès. Connectez-vous.',
          ),
        ),
      );
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Impossible de contacter le serveur.');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Créer un compte')),
      body: SafeArea(
        child: Form(
          key: _formKey,
          child: ListView(
            padding: const EdgeInsets.all(24),
            children: [
              const Text('Inscription développeur',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
              const SizedBox(height: 20),
              if (_error != null) ...[
                Text(_error!, style: const TextStyle(color: Colors.red)),
                const SizedBox(height: 12),
              ],
              _field(_nom, 'Nom'),
              _field(_prenom, 'Prénom'),
              _field(_email, 'Adresse e-mail', email: true),
              _field(_adresse, 'Adresse'),
              _field(_ville, 'Ville'),
              _field(_password, 'Mot de passe',
                  password: !_showPassword,
                  suffixIcon: IconButton(
                    onPressed: () {
                      setState(() => _showPassword = !_showPassword);
                    },
                    icon: Icon(_showPassword
                        ? Icons.visibility_off
                        : Icons.visibility),
                    tooltip: _showPassword
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe',
                  ),
                  validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Le mot de passe est requis.';
                }
                if (value.length < 6) return 'Minimum 6 caractères.';
                return null;
              }),
              _field(_confirmation, 'Confirmer le mot de passe',
                  password: !_showConfirmation,
                  suffixIcon: IconButton(
                    onPressed: () {
                      setState(() => _showConfirmation = !_showConfirmation);
                    },
                    icon: Icon(_showConfirmation
                        ? Icons.visibility_off
                        : Icons.visibility),
                    tooltip: _showConfirmation
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe',
                  ),
                  validator: (value) {
                if (value != _password.text) {
                  return 'Les mots de passe sont différents.';
                }
                return null;
              }),
              const SizedBox(height: 8),
              FilledButton(
                onPressed: _loading ? null : _register,
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: _loading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Créer mon compte'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _field(
    TextEditingController controller,
    String label, {
    bool email = false,
    bool password = false,
    Widget? suffixIcon,
    String? Function(String?)? validator,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TextFormField(
        controller: controller,
        keyboardType: email ? TextInputType.emailAddress : null,
        obscureText: password,
        decoration: InputDecoration(
          labelText: label,
          border: const OutlineInputBorder(),
          suffixIcon: suffixIcon,
        ),
        validator: validator ??
            (value) {
              final error = _required(value, label);
              if (error != null) return error;
              if (email && !value!.contains('@')) return 'E-mail invalide.';
              return null;
            },
      ),
    );
  }
}
