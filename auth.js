/**
 * Frontend-only session cleanup for US-W04.
 *
 * Remove only known authentication keys. Do not clear the whole storage,
 * because other application preferences/data may belong to other features.
 * Adapt the key list to the exact names used by the existing login feature.
 */
const AUTH_STORAGE_KEYS = [
  "token",
  "accessToken",
  "authToken",
  "user",
  "currentUser",
  "auth",
];

export function clearDeveloperSession() {
  AUTH_STORAGE_KEYS.forEach((key) => {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  });
}
