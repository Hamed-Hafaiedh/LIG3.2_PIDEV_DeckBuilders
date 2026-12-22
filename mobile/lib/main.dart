import 'package:flutter/material.dart';

import 'models/user.dart';
import 'screens/home_page.dart';
import 'screens/login_page.dart';
import 'services/api_client.dart';
import 'services/auth_service.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DevOnDeck',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
        useMaterial3: true,
      ),
      home: const AuthGate(),
    );
  }
}

class AuthGate extends StatefulWidget {
  const AuthGate({super.key});

  @override
  State<AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<AuthGate> {
  final _authService = AuthService();
  bool _loading = true;
  User? _user;
  String? _accessError;

  @override
  void initState() {
    super.initState();
    _restoreSession();
  }

  Future<void> _restoreSession() async {
    try {
      if (await _authService.hasToken()) {
        _user = await _authService.getCurrentUser();
      }
    } on ApiException catch (error) {
      if (error.statusCode == 403) {
        _accessError = error.message;
      }
      try {
        await _authService.logout();
      } catch (_) {
        // Le token sera ignoré si le stockage sécurisé n’est pas disponible.
      }
    } catch (_) {
      try {
        await _authService.logout();
      } catch (_) {
        // Le token sera ignoré si le stockage sécurisé n’est pas disponible.
      }
    }
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    return _user == null
        ? LoginPage(errorMessage: _accessError)
        : HomePage(user: _user!);
  }
}
