import 'package:flutter/material.dart';

import '../models/user.dart';
import '../services/auth_service.dart';
import 'account_edit_page.dart';
import 'applications_page.dart';
import 'jobs_page.dart';
import 'login_page.dart';
import 'profile_page.dart';

class HomePage extends StatelessWidget {
  final Utilisateur user;
  final AuthService authService;
  final VoidCallback? onLogout;
  final ValueChanged<String>? onNavigate;

  HomePage({
    super.key,
    required this.user,
    AuthService? authService,
    this.onLogout,
    this.onNavigate,
  }) : authService = authService ?? AuthService();

  Future<void> _logout(BuildContext context) async {
    await authService.logout();
    if (!context.mounted) return;
    if (onLogout != null) {
      onLogout!();
      return;
    }
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => LoginPage()),
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: const Text('DevOnDeck'),
      actions: [
        IconButton(
          onPressed: () => _logout(context),
          icon: const Icon(Icons.logout_rounded),
          tooltip: 'Déconnexion',
        ),
      ],
    ),
    body: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 760),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
          children: [
            _welcomeCard(context),
            const SizedBox(height: 24),
            const Text(
              'Mon espace',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w800,
                color: Colors.white,
              ),
            ),
            const SizedBox(height: 12),
            LayoutBuilder(
              builder: (context, constraints) {
                final columns = constraints.maxWidth > 520 ? 2 : 1;
                return GridView.count(
                  crossAxisCount: columns,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                  childAspectRatio: columns == 2 ? 1.7 : 3.2,
                  children: [
                    _menuCard(
                      context,
                      'Mon compte',
                      'Modifier mes informations',
                      Icons.person_outline,
                      const Color(0xFF818CF8),
                      () => _open(
                        context,
                        '/account',
                        AccountEditPage(user: user),
                      ),
                    ),
                    _menuCard(
                      context,
                      'Mon profil',
                      'Compétences et biographie',
                      Icons.badge_outlined,
                      const Color(0xFF67E8F9),
                      () => _open(context, '/profile', ProfilePage()),
                    ),
                    _menuCard(
                      context,
                      'Les postes',
                      'Découvrir les opportunités',
                      Icons.work_outline,
                      const Color(0xFFFBBF24),
                      () => _open(context, '/jobs', JobsPage()),
                    ),
                    _menuCard(
                      context,
                      'Candidatures',
                      'Suivre mes demandes',
                      Icons.assignment_outlined,
                      const Color(0xFFC084FC),
                      () => _open(context, '/applications', ApplicationsPage()),
                    ),
                  ],
                );
              },
            ),
          ],
        ),
      ),
    ),
  );

  Widget _welcomeCard(BuildContext context) => Container(
    padding: const EdgeInsets.all(22),
    decoration: BoxDecoration(
      gradient: const LinearGradient(
        colors: [Color(0xFF5147A7), Color(0xFF6A61C0)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ),
      borderRadius: BorderRadius.circular(24),
      boxShadow: [
        BoxShadow(
          color: const Color(0xFF5147A7).withAlpha(45),
          blurRadius: 18,
          offset: const Offset(0, 8),
        ),
      ],
    ),
    child: Row(
      children: [
        CircleAvatar(
          radius: 30,
          backgroundColor: Colors.white.withAlpha(45),
          child: const Icon(Icons.code_rounded, color: Colors.white, size: 30),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Bienvenue',
                style: TextStyle(color: Color(0xFFE9E8FF), fontSize: 14),
              ),
              Text(
                user.displayName,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 23,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 3),
              Text(
                user.email,
                style: const TextStyle(color: Color(0xFFE9E8FF), fontSize: 13),
              ),
            ],
          ),
        ),
      ],
    ),
  );

  void _open(BuildContext context, String location, Widget fallback) {
    if (onNavigate != null) {
      onNavigate!(location);
      return;
    }
    Navigator.push(context, MaterialPageRoute(builder: (_) => fallback));
  }

  Widget _menuCard(
    BuildContext context,
    String title,
    String subtitle,
    IconData icon,
    Color color,
    VoidCallback onPressed,
  ) => Card(
    margin: EdgeInsets.zero,
    child: InkWell(
      onTap: onPressed,
      borderRadius: BorderRadius.circular(20),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Container(
              width: 45,
              height: 45,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: color.withAlpha(24),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(icon, color: color),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 16,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    subtitle,
                    style: const TextStyle(
                      color: Color(0xFFB6C2D9),
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
            const Icon(
              Icons.arrow_forward_ios_rounded,
              size: 15,
              color: Color(0xFF8090AE),
            ),
          ],
        ),
      ),
    ),
  );
}
