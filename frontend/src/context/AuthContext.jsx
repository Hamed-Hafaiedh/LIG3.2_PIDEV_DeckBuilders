// src/context/AuthContext.jsx
// ─────────────────────────────────────────────────────────────
// Contexte React global pour gérer l'état d'authentification.
// Tous les composants de l'app peuvent accéder à :
//   - currentUser : les infos de l'utilisateur connecté
//   - token       : le JWT
//   - login()     : fonction de connexion
//   - logout()    : fonction de déconnexion
//   - isAuthenticated : booléen
// ─────────────────────────────────────────────────────────────
import { createContext, useEffect, useState } from "react";
import authService from "../services/authService";

// 1. Créer le contexte
const AuthContext = createContext(null);

const getStoredUser = () => {
  const savedUser = localStorage.getItem("user");

  if (!savedUser) return null;

  try {
    return JSON.parse(savedUser);
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
};

// 2. Provider : enveloppe toute l'application dans App.jsx
export const AuthProvider = ({ children }) => {
  // Charge l'utilisateur depuis le localStorage si déjà connecté
  const [currentUser, setCurrentUser] = useState(getStoredUser);

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null,
  );
  const [loading, setLoading] = useState(false);

  // Vérifie si l'utilisateur est authentifié
  const isAuthenticated = !!token && !!currentUser;

  // ── Écoute l'événement de déconnexion forcée (token expiré) ─
  // Déclenché par l'intercepteur Axios en cas de 401
  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setCurrentUser(null);
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // ── Connexion ────────────────────────────────────────────
  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);

      // Sauvegarde le token et l'utilisateur dans le localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setToken(data.token);
      setCurrentUser(data.user);

      return data; // Retourne les données pour la redirection dans Login.jsx
    } finally {
      setLoading(false);
    }
  };

  // ── Mise à jour locale de l'utilisateur connecté ─────────
  const updateCurrentUser = (updatedFields) => {
    setCurrentUser((previous) => {
      if (!previous) return previous;
      const nextUser = { ...previous, ...updatedFields };
      localStorage.setItem("user", JSON.stringify(nextUser));
      return nextUser;
    });
  };

  // ── Déconnexion ──────────────────────────────────────────
  const logout = () => {
    authService.logout();
    setToken(null);
    setCurrentUser(null);
  };

  // Les valeurs exposées à tous les composants enfants
  const value = {
    currentUser,
    token,
    isAuthenticated,
    loading,
    login,
    logout,
    updateCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
