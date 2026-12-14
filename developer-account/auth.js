/**
 * Frontend session helper shared by registration (US-W01) and logout (US-W04).
 *
 * Only non-sensitive data is stored (never the password).
 * Adapt SESSION_KEY / LEGACY_AUTH_KEYS to the names used by the team's real
 * login implementation.
 */
const SESSION_KEY = "devondeck_session";

// Keys possibly used by other parts of the app: removed on logout.
// Never clear the whole storage: other features may keep their own data there.
const LEGACY_AUTH_KEYS = ["token", "accessToken", "authToken", "user", "currentUser", "auth"];

export function saveDeveloperSession({ user, token = null }) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }));
  } catch {
    /* storage unavailable (private mode, quota): session lives in memory only */
  }
}

export function getDeveloperSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDeveloperSession() {
  [SESSION_KEY, ...LEGACY_AUTH_KEYS].forEach((key) => {
    try {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  });
}
