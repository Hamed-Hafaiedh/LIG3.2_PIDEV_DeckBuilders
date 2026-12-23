import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/api_config.dart';
import 'auth_storage.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

class ApiClient {
  final AuthStorage storage;
  final http.Client _client;

  ApiClient({AuthStorage? storage, http.Client? client})
    : storage = storage ?? AuthStorage(),
      _client = client ?? http.Client();

  // Petit intercepteur maison : le token est ajouté à chaque requête protégée.
  Future<Map<String, String>> _headers({required bool withToken}) async {
    final headers = <String, String>{'Content-Type': 'application/json'};
    if (withToken) {
      final token = await storage.getToken();
      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
    }
    return headers;
  }

  Future<Map<String, dynamic>> post(
    String path,
    Map<String, dynamic> body, {
    bool withToken = false,
  }) async {
    final response = await _client.post(
      Uri.parse('$apiBaseUrl$path'),
      headers: await _headers(withToken: withToken),
      body: jsonEncode(body),
    );
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> put(
    String path,
    Map<String, dynamic> body, {
    bool withToken = false,
  }) async {
    final response = await _client.put(
      Uri.parse('$apiBaseUrl$path'),
      headers: await _headers(withToken: withToken),
      body: jsonEncode(body),
    );
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> get(
    String path, {
    bool withToken = false,
  }) async {
    final response = await _client.get(
      Uri.parse('$apiBaseUrl$path'),
      headers: await _headers(withToken: withToken),
    );
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> _handleResponse(http.Response response) async {
    Map<String, dynamic> data = {};
    if (response.body.isNotEmpty) {
      final decoded = jsonDecode(response.body);
      if (decoded is Map) {
        data = Map<String, dynamic>.from(decoded);
      }
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return data;
    }

    if (response.statusCode == 401) {
      await storage.deleteToken();
    }

    final message =
        data['message']?.toString() ??
        data['error']?.toString() ??
        'Une erreur est survenue. Réessayez.';
    throw ApiException(message, statusCode: response.statusCode);
  }
}
