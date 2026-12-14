# US-W01 + US-W04 — Création et déconnexion de compte développeur

Frontend React only. One flow: registration -> signed-in developer space -> Déconnexion in the header -> back to registration.

Copy `developer-account/` into the team's `src/`.

```jsx
<DeveloperAccount
  onRegister={(payload) => api.registerDeveloper(payload)}  // returns { user, token }
  onLoginClick={() => navigate("/login")}
  onLoggedOut={() => navigate("/login")}                    // optional
>
  {/* existing developer pages */}
</DeveloperAccount>
```

Before merging:
- Adapt `SESSION_KEY` / `LEGACY_AUTH_KEYS` in `auth.js` to the team's real auth keys.
- Without `onRegister`, registration runs in demo mode (local session, flagged in the UI). Connect the real API.
- The password is only sent to `onRegister`; never stored in the session.
- Do not replace App.jsx, package.json, the router or global CSS.
