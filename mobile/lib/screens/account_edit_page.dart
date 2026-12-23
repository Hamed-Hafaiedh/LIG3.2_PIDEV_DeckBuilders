import 'package:flutter/material.dart';

import '../models/user.dart';
import '../services/api_client.dart';
import '../services/auth_service.dart';
import 'login_page.dart';

/// Écran de modification du compte développeur (DOD-54 / US-M03).
class AccountEditPage extends StatefulWidget {
  final User user;
  final AuthService authService;

  AccountEditPage({super.key, required this.user, AuthService? authService})
    : authService = authService ?? AuthService();

  @override
  State<AccountEditPage> createState() => _AccountEditPageState();
}

class _AccountEditPageState extends State<AccountEditPage> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _nom;
  late final TextEditingController _prenom;
  late final TextEditingController _email;
  late final TextEditingController _adresse;
  late final TextEditingController _ville;
  final _motDePasse = TextEditingController();
  final _confirmation = TextEditingController();

  bool _loading = false;
  bool _showPassword = false;
  String? _error;
  String? _success;
  User? _updatedUser;

  @override
  void initState() {
    super.initState();
    _nom = TextEditingController(text: widget.user.nom ?? '');
    _prenom = TextEditingController(text: widget.user.prenom ?? '');
    _email = TextEditingController(text: widget.user.email);
    _adresse = TextEditingController(text: widget.user.adresse ?? '');
    _ville = TextEditingController(text: widget.user.ville ?? '');
  }

  @override
  void dispose() {
    for (final controller in [
      _nom,
      _prenom,
      _email,
      _adresse,
      _ville,
      _motDePasse,
      _confirmation,
    ]) {
      controller.dispose();
    }
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _loading = true;
      _error = null;
      _success = null;
    });

    try {
      final updatedUser = await widget.authService.updateAccount(
        nom: _nom.text,
        prenom: _prenom.text,
        email: _email.text,
        motDePasse: _motDePasse.text.isEmpty ? null : _motDePasse.text,
        adresse: _adresse.text,
        ville: _ville.text,
      );
      if (!mounted) return;

      final emailChanged =
          updatedUser.email.toLowerCase() != widget.user.email.toLowerCase();
      if (emailChanged) {
        // Le token contient l'ancienne adresse e-mail : il faut se reconnecter.
        await widget.authService.logout();
        if (!mounted) return;
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(
            builder: (_) => LoginPage(
              successMessage:
                  'Adresse e-mail modifiée avec succès. Reconnectez-vous avec votre nouvelle adresse.',
              authService: widget.authService,
            ),
          ),
          (_) => false,
        );
        return;
      }

      _motDePasse.clear();
      _confirmation.clear();
      setState(() {
        _updatedUser = updatedUser;
        _success = 'Compte modifié avec succès.';
      });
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

  void _goBack() {
    Navigator.pop(context, _updatedUser);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          onPressed: _loading ? null : _goBack,
          icon: const Icon(Icons.arrow_back),
          tooltip: 'Retour',
        ),
        title: const Text('Modifier mon compte'),
      ),
      body: SafeArea(
        child: Form(
          key: _formKey,
          child: ListView(
            padding: const EdgeInsets.all(24),
            children: [
              const Text(
                'Mes informations de connexion',
                style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              const Text(
                'Modifiez vos informations personnelles ou vos identifiants.',
              ),
              const SizedBox(height: 20),
              if (_success != null) ...[
                _MessageBox(message: _success!, success: true),
                const SizedBox(height: 12),
              ],
              if (_error != null) ...[
                _MessageBox(message: _error!),
                const SizedBox(height: 12),
              ],
              _field(_nom, 'Nom'),
              _field(_prenom, 'Prénom'),
              _field(_email, 'Adresse e-mail', email: true),
              _field(_adresse, 'Adresse'),
              _field(_ville, 'Ville'),
              _field(
                _motDePasse,
                'Nouveau mot de passe (facultatif)',
                password: true,
                suffixIcon: IconButton(
                  onPressed: () {
                    setState(() => _showPassword = !_showPassword);
                  },
                  icon: Icon(
                    _showPassword ? Icons.visibility_off : Icons.visibility,
                  ),
                  tooltip: _showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe',
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) return null;
                  if (value.length < 6) return 'Minimum 6 caractères.';
                  return null;
                },
              ),
              _field(
                _confirmation,
                'Confirmer le nouveau mot de passe',
                password: true,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return _motDePasse.text.isEmpty
                        ? null
                        : 'Veuillez confirmer le mot de passe.';
                  }
                  if (value != _motDePasse.text) {
                    return 'Les mots de passe sont différents.';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 8),
              FilledButton(
                onPressed: _loading ? null : _save,
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: _loading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Enregistrer les modifications'),
                ),
              ),
              if (_updatedUser != null) ...[
                const SizedBox(height: 12),
                OutlinedButton(
                  onPressed: _goBack,
                  child: const Text('Retour à l’accueil'),
                ),
              ],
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
        obscureText: password && !_showPassword,
        decoration: InputDecoration(
          labelText: label,
          border: const OutlineInputBorder(),
          suffixIcon: suffixIcon,
        ),
        validator:
            validator ??
            (value) {
              if (value == null || value.trim().isEmpty) {
                return '$label est requis.';
              }
              if (email && (!value.contains('@') || !value.contains('.'))) {
                return 'E-mail invalide.';
              }
              return null;
            },
      ),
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
