# DevOnDeck Backend (Node.js + Express + MongoDB)

Implémentation des User Stories **US-W41 (DOD-43)** et **US-W47 (DOD-49)**, compatible avec le frontend React dans `../frontend`.

## Installation & Démarrage

```bash
cd backend
npm install
cp .env.example .env
# Renseigner MONGODB_URI (MongoDB local ou MongoDB Atlas) dans .env
npm run seed   # Crée le compte admin par défaut + utilisateurs et compétences de test
npm run dev    # Démarre l'API sur http://localhost:5000
```

Compte administrateur créé par `npm run seed` (modifiable dans `.env`) :
- **Email :** `admin@devondeck.tn`
- **Mot de passe :** `Admin123!`

## Endpoints

### Authentification (`/api/auth`)
- `POST /api/auth/register/developer`
- `POST /api/auth/register/organization`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)

### US-W41 (`DOD-43`) — Consultation des utilisateurs (Admin)
- `GET /api/admin/users?role=all|developer|organization&search=...&page=1&limit=10&sortBy=createdAt&order=desc`
- `GET /api/admin/users/:id`

### US-W47 (`DOD-49`) — Gestion du référentiel des compétences (Admin)
- `GET /api/skills` (liste publique des compétences actives)
- `GET /api/admin/skills?category=all|language|framework|library|database|tool|other&search=...&page=1&limit=20`
- `GET /api/admin/skills/:id`
- `POST /api/admin/skills` (`{ name, category, description, isActive }`)
- `PUT /api/admin/skills/:id`
- `DELETE /api/admin/skills/:id`

## Tests

```bash
npm test
```
