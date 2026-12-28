import 'dart:async';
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

  ApiClient({AuthStorage? storage}) : storage = storage ?? AuthStorage();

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
    bool mobileClient = false,
  }) async {
    late final http.Response response;
    try {
      response = await http
          .post(
            Uri.parse('$apiBaseUrl$path'),
            headers: {
              ...await _headers(withToken: withToken),
              if (mobileClient) 'X-Client': 'mobile',
            },
            body: jsonEncode(body),
          )
          .timeout(const Duration(seconds: 8));
    } on TimeoutException {
      throw const ApiException(
        'Le serveur ne répond pas. Vérifiez que le backend est démarré sur le port 5000.',
      );
    } on http.ClientException {
      throw const ApiException(
        'Serveur inaccessible. Vérifiez l’adresse de l’API et le démarrage du backend.',
      );
    }
    return _handleResponse(response);
  }

  Future<dynamic> getData(String path, {bool withToken = false}) async {
    final response = await _request(() async => http.get(
          Uri.parse('$apiBaseUrl$path'),
          headers: await _headers(withToken: withToken),
        ));
    return _handleResponseData(response);
  }

  Future<Map<String, dynamic>> put(
    String path,
    Map<String, dynamic> body, {
    bool withToken = false,
  }) async {
    final response = await _request(() async => http.put(
          Uri.parse('$apiBaseUrl$path'),
          headers: await _headers(withToken: withToken),
          body: jsonEncode(body),
        ));
    return _handleResponse(response);
  }

  Future<dynamic> putData(
    String path,
    dynamic body, {
    bool withToken = false,
  }) async {
    final response = await _request(() async => http.put(
          Uri.parse('$apiBaseUrl$path'),
          headers: await _headers(withToken: withToken),
          body: jsonEncode(body),
        ));
    return _handleResponseData(response);
  }

  Future<Map<String, dynamic>> get(
    String path, {
    bool withToken = false,
  }) async {
    final response = await _request(() async => http.get(
          Uri.parse('$apiBaseUrl$path'),
          headers: await _headers(withToken: withToken),
        ));
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> _handleResponse(http.Response response) async {
    final data = await _handleResponseData(response);
    if (data is Map) return Map<String, dynamic>.from(data);
    return {};
  }

  Future<dynamic> _handleResponseData(http.Response response) async {
    Map<String, dynamic> data = {};
    dynamic decodedData = data;
    if (response.body.isNotEmpty) {
      try {
        decodedData = jsonDecode(response.body);
      } on FormatException {
        throw ApiException(
          'Le serveur a renvoyé une réponse invalide.',
          statusCode: response.statusCode,
        );
      }
      if (decodedData is Map) data = Map<String, dynamic>.from(decodedData);
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return decodedData;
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

  Future<http.Response> _request(Future<http.Response> Function() request) async {
    try {
      return await request().timeout(const Duration(seconds: 8));
    } on TimeoutException {
      throw const ApiException(
        'Le serveur ne répond pas. Vérifiez que le backend est démarré sur le port 5000.',
      );
    } on http.ClientException {
      throw const ApiException(
        'Serveur inaccessible. Vérifiez l’adresse de l’API et le démarrage du backend.',
      );
    }
  }
}
