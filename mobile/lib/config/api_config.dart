import 'package:flutter/foundation.dart';

const _androidEmulatorApiUrl = 'http://10.0.2.2:5000/api';
const _computerApiUrl = 'http://localhost:5000/api';
const _configuredApiUrl = String.fromEnvironment('API_URL');

// Android Emulator utilise 10.0.2.2 pour atteindre le PC hôte.
// Windows, macOS, Linux et Flutter Web utilisent localhost.
final apiBaseUrl = _configuredApiUrl.isNotEmpty
    ? _configuredApiUrl
    : (defaultTargetPlatform == TargetPlatform.android
          ? _androidEmulatorApiUrl
          : _computerApiUrl);
