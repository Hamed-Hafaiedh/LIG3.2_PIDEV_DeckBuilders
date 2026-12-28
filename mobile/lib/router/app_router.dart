import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../models/user.dart';
import '../screens/account_edit_page.dart';
import '../screens/applications_page.dart';
import '../screens/home_page.dart';
import '../screens/job_detail_page.dart';
import '../screens/jobs_page.dart';
import '../screens/login_page.dart';
import '../screens/profile_page.dart';
import '../screens/register_page.dart';
import '../services/api_client.dart';
import '../services/auth_service.dart';

class AuthController extends ChangeNotifier {
  final AuthService authService;

  AuthController({AuthService? authService})
    : authService = authService ?? AuthService();

  Utilisateur? user;
  bool loading = true;
  String? accessError;

  Future<void> restoreSession() async {
    try {
      if (await authService.hasToken()) {
        user = await authService.getCurrentUser();
      }
    } on ApiException catch (error) {
      if (error.statusCode == 403) accessError = error.message;
      await _removeTokenSafely();
    } catch (_) {
      await _removeTokenSafely();
    } finally {
      loading = false;
      notifyListeners();
    }
  }

  void setUser(Utilisateur value) {
    user = value;
    accessError = null;
    notifyListeners();
  }

  void clearUser() {
    user = null;
    notifyListeners();
  }

  Future<void> _removeTokenSafely() async {
    try {
      await authService.logout();
    } catch (_) {
      // Une session invalide ne doit pas bloquer l'affichage de la connexion.
    }
  }
}

GoRouter createAppRouter(AuthController auth) {
  return GoRouter(
    initialLocation: '/loading',
    refreshListenable: auth,
    redirect: (context, state) {
      final location = state.matchedLocation;
      if (auth.loading) return location == '/loading' ? null : '/loading';

      final isPublic = location == '/login' || location == '/register';
      if (auth.user == null) return isPublic ? null : '/login';
      return isPublic || location == '/loading' ? '/home' : null;
    },
    routes: [
      GoRoute(
        path: '/loading',
        builder: (context, state) =>
            const Scaffold(body: Center(child: CircularProgressIndicator())),
      ),
      GoRoute(
        path: '/login',
        builder: (context, state) => LoginPage(
          authService: auth.authService,
          successMessage: state.extra is String ? state.extra as String : null,
          errorMessage: auth.accessError,
          onLoginSuccess: (user) => auth.setUser(user),
          onRegister: () => context.go('/register'),
        ),
      ),
      GoRoute(
        path: '/register',
        builder: (context, state) => RegisterPage(
          authService: auth.authService,
          onRegistered: (message) => context.go('/login', extra: message),
        ),
      ),
      ShellRoute(
        builder: (context, state, child) {
          final location = state.matchedLocation;
          final selectedIndex = location.startsWith('/jobs')
              ? 1
              : location == '/profile' || location == '/account'
              ? 2
              : location == '/applications'
              ? 3
              : 0;
          return Scaffold(
            body: child,
            bottomNavigationBar: NavigationBar(
              selectedIndex: selectedIndex,
              onDestinationSelected: (index) {
                const locations = [
                  '/home',
                  '/jobs',
                  '/profile',
                  '/applications',
                ];
                context.go(locations[index]);
              },
              destinations: const [
                NavigationDestination(
                  icon: Icon(Icons.home_outlined),
                  selectedIcon: Icon(Icons.home),
                  label: 'Accueil',
                ),
                NavigationDestination(
                  icon: Icon(Icons.work_outline),
                  selectedIcon: Icon(Icons.work),
                  label: 'Postes',
                ),
                NavigationDestination(
                  icon: Icon(Icons.person_outline),
                  selectedIcon: Icon(Icons.person),
                  label: 'Profil',
                ),
                NavigationDestination(
                  icon: Icon(Icons.assignment_outlined),
                  selectedIcon: Icon(Icons.assignment),
                  label: 'Candidatures',
                ),
              ],
            ),
          );
        },
        routes: [
          GoRoute(
            path: '/home',
            builder: (context, state) => HomePage(
              user: auth.user!,
              authService: auth.authService,
              onLogout: auth.clearUser,
              onNavigate: context.go,
            ),
          ),
          GoRoute(
            path: '/account',
            builder: (context, state) => AccountEditPage(user: auth.user!),
          ),
          GoRoute(path: '/profile', builder: (context, state) => ProfilePage()),
          GoRoute(
            path: '/jobs',
            builder: (context, state) =>
                JobsPage(onJobSelected: (id) => context.push('/jobs/$id')),
          ),
          GoRoute(
            path: '/jobs/:id',
            builder: (context, state) =>
                JobDetailPage(jobId: state.pathParameters['id']!),
          ),
          GoRoute(
            path: '/applications',
            builder: (context, state) => ApplicationsPage(),
          ),
        ],
      ),
    ],
  );
}
