const apiBaseUrl = String.fromEnvironment(
  'API_URL',
  // Android Emulator -> machine host. Le backend écoute sur le port 5000.
  defaultValue: 'http://10.0.2.2:5000/api',
);
