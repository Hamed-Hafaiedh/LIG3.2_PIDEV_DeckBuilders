# DevOnDeck — Frontend

Frontend React/Vite de DevOnDeck, limité aux fonctionnalités du Sprint 1 :

- création de compte et authentification développeur/organisation ;
- authentification administrateur et déconnexion ;
- création du profil professionnel développeur avec 5 langages et des compétences supplémentaires ;
- consultation/suspension/réactivation des utilisateurs par l’administrateur ;
- gestion du référentiel des compétences par l’administrateur.

## Lancer le projet

```bash
npm install
npm run dev
```

L’API est configurée avec `VITE_API_BASE_URL` et utilise par défaut `http://localhost:5000/api`.

## Vérifications

```bash
npm run lint
npm run build
```

## Organisation

```text
src/
├── api/          # Client Axios et intercepteurs
├── components/   # Composants réutilisables et formulaires d’authentification
├── context/      # État global d’authentification
├── hooks/        # Hooks React partagés
├── pages/        # Écrans par rôle et pages publiques
├── services/     # Appels API par domaine métier
└── utils/        # Validation et fonctions utilitaires
```