# DevOnDeck Mobile

Frontend Flutter des user stories `DOD-52` et `DOD-53` :

- inscription développeur ;
- connexion avec JWT ;
- stockage sécurisé du token ;
- restauration de session et déconnexion.

## Lancer l’application

Depuis le dossier `mobile` :

```bash
flutter pub get
flutter run
```

Le backend Spring doit être lancé sur le port `5000`.

- Émulateur Android : l’URL par défaut est `http://10.0.2.2:5000/api`.
- Flutter Web ou téléphone physique : indique l’adresse de la machine qui lance le backend :

```bash
flutter run --dart-define=API_URL=http://ADRESSE_IP_DU_PC:5000/api
```

Les routes utilisées sont celles du backend présent dans le projet :

- `POST /api/auth/register/developer`
- `POST /api/auth/login`
- `GET /api/auth/me`
