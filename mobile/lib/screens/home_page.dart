import 'package:flutter/material.dart';

import '../models/user.dart';
import '../services/auth_service.dart';
import 'login_page.dart';
import 'postes_list_page.dart';

class HomePage extends StatelessWidget {
  final User user;
  final AuthService authService;

  HomePage({super.key, required this.user, AuthService? authService})
      : authService = authService ?? AuthService();

  Future<void> _logout(BuildContext context) async {
    await authService.logout();
    if (!context.mounted) return;
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => LoginPage()),
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('DevOnDeck'),
        actions: [
          IconButton(
            onPressed: () => _logout(context),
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
                'Bienvenue ${user.displayName}',
                style: Theme.of(context).textTheme.headlineSmall,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text(user.email),
              const SizedBox(height: 24),
              const Text('Session active'),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => PostesListPage(user: user),
                    ),
                  );
                },
                icon: const Icon(Icons.work_outline),
                label: const Text('Consulter les offres de poste'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}