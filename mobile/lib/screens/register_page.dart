import 'package:flutter/material.dart';

import '../services/api_client.dart';
import '../services/auth_service.dart';
import 'login_page.dart';

class RegisterPage extends StatefulWidget {
  final AuthService authService;
  final ValueChanged<String>? onRegistered;

  RegisterPage({super.key, AuthService? authService, this.onRegistered})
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

  String? _required(String? value, String label) =>
      value == null || value.trim().isEmpty ? '$label est requis.' : null;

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
      const message = 'Compte créé avec succès. Connectez-vous.';
      if (widget.onRegistered != null) {
        widget.onRegistered!(message);
        return;
      }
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
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(24, 20, 24, 32),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 560),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      width: 64,
                      height: 64,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: const Color(0x1A67E8F9),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Icon(
                        Icons.code_rounded,
                        size: 34,
                        color: Color(0xFF67E8F9),
                      ),
                    ),
                    const SizedBox(height: 18),
                    const Text(
                      'Inscription développeur',
                      style: TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w800,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Créez votre compte et commencez à construire votre profil professionnel.',
                      style: TextStyle(
                        fontSize: 15,
                      color: Color(0xFFB6C2D9),
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 24),
                    if (_error != null) ...[
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFFEEEE),
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Icon(
                              Icons.error_outline,
                              color: Color(0xFFD14343),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                _error!,
                                style: const TextStyle(
                                  color: Color(0xFFB32D2D),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                    ],
                    _field(_nom, 'Nom'),
                    _field(_prenom, 'Prénom'),
                    _field(_email, 'Adresse e-mail', email: true),
                    _field(_adresse, 'Adresse'),
                    _field(_ville, 'Ville'),
                    _field(
                      _password,
                      'Mot de passe',
                      password: !_showPassword,
                      suffixIcon: _passwordIcon(true),
                    ),
                    _field(
                      _confirmation,
                      'Confirmer le mot de passe',
                      password: !_showConfirmation,
                      suffixIcon: _passwordIcon(false),
                      validator: (value) {
                        if (value != _password.text) {
                          return 'Les mots de passe sont différents.';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 8),
                    FilledButton.icon(
                      onPressed: _loading ? null : _register,
                      icon: _loading
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(Icons.arrow_forward_rounded),
                      label: Text(
                        _loading ? 'Création en cours...' : 'Créer mon compte',
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _passwordIcon(bool firstPassword) => IconButton(
    onPressed: () => setState(() {
      if (firstPassword) {
        _showPassword = !_showPassword;
      } else {
        _showConfirmation = !_showConfirmation;
      }
    }),
    icon: Icon(
      (firstPassword ? _showPassword : _showConfirmation)
          ? Icons.visibility_off_outlined
          : Icons.visibility_outlined,
    ),
  );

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
          prefixIcon: Icon(_iconFor(label)),
          suffixIcon: suffixIcon,
        ),
        validator:
            validator ??
            (value) {
              final error = _required(value, label);
              if (error != null) return error;
              if (email && !value!.contains('@')) return 'E-mail invalide.';
              if (label == 'Mot de passe' && value!.length < 6) {
                return 'Minimum 6 caractères.';
              }
              return null;
            },
      ),
    );
  }

  IconData _iconFor(String label) {
    if (label == 'Adresse e-mail') return Icons.mail_outline;
    if (label == 'Adresse') return Icons.home_outlined;
    if (label == 'Ville') return Icons.location_on_outlined;
    if (label.contains('Mot de passe')) return Icons.lock_outline;
    return Icons.person_outline;
  }
}
