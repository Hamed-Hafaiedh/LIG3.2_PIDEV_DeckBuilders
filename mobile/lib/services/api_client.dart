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
    final data = await _decodeResponse(response);
    return _asMap(data);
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
    final data = await _decodeResponse(response);
    return _asMap(data);
  }

  Future<Map<String, dynamic>> get(
    String path, {
    bool withToken = false,
  }) async {
    final response = await _client.get(
      Uri.parse('$apiBaseUrl$path'),
      headers: await _headers(withToken: withToken),
    );
    final data = await _decodeResponse(response);
    return _asMap(data);
  }

  /// Récupère une réponse JSON qui est une liste (par exemple le catalogue).
  Future<List<dynamic>> getList(String path, {bool withToken = false}) async {
    final response = await _client.get(
      Uri.parse('$apiBaseUrl$path'),
      headers: await _headers(withToken: withToken),
    );
    final data = await _decodeResponse(response);
    if (data is List) return data;
    return [];
  }

  Map<String, dynamic> _asMap(dynamic data) {
    if (data is Map) return Map<String, dynamic>.from(data);
    return {};
  }

  Future<dynamic> _decodeResponse(http.Response response) async {
    dynamic data;
    if (response.body.isNotEmpty) {
      data = jsonDecode(response.body);
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return data;
    }

    if (response.statusCode == 401) {
      await storage.deleteToken();
    }

    String? message;
    if (data is Map) {
      message = data['message']?.toString() ?? data['error']?.toString();
    }
    throw ApiException(
      message ?? 'Une erreur est survenue. Réessayez.',
      statusCode: response.statusCode,
    );
  }
}
