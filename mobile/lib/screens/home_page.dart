import 'package:flutter/material.dart';

import '../models/user.dart';
import '../services/auth_service.dart';
import '../services/developer_service.dart';
import 'account_edit_page.dart';
import 'login_page.dart';
import 'profile_page.dart';

class HomePage extends StatefulWidget {
  final User user;
  final AuthService authService;
  final DeveloperService developerService;

  HomePage({
    super.key,
    required this.user,
    AuthService? authService,
    DeveloperService? developerService,
  }) : authService = authService ?? AuthService(),
       developerService = developerService ?? DeveloperService();

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  late User _user;

  @override
  void initState() {
    super.initState();
    _user = widget.user;
  }

  Future<void> _logout() async {
    await widget.authService.logout();
    if (!mounted) return;
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(
        builder: (_) => LoginPage(authService: widget.authService),
      ),
      (_) => false,
    );
  }

  Future<void> _openAccountEditPage() async {
    final updatedUser = await Navigator.push<User>(
      context,
      MaterialPageRoute(
        builder: (_) =>
            AccountEditPage(user: _user, authService: widget.authService),
      ),
    );

    if (updatedUser != null && mounted) {
      setState(() => _user = updatedUser);
    }
  }

  Future<void> _openProfilePage() async {
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => ProfilePage(developerService: widget.developerService),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('DevOnDeck'),
        actions: [
          IconButton(
            onPressed: _openAccountEditPage,
            icon: const Icon(Icons.manage_accounts_outlined),
            tooltip: 'Modifier mon compte',
          ),
          IconButton(
            onPressed: _logout,
            icon: const Icon(Icons.logout),
            tooltip: 'Déconnexion',
          ),
        ],
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.account_circle, size: 80, color: Colors.indigo),
              const SizedBox(height: 16),
              Text(
                'Bienvenue ${_user.displayName}',
                style: Theme.of(context).textTheme.headlineSmall,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text(_user.email),
              const SizedBox(height: 24),
              const Text('Session active'),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: _openProfilePage,
                icon: const Icon(Icons.person_outline),
                label: const Text('Voir mon profil'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
