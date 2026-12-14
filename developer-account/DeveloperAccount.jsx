import React, { useState } from "react";
import DeveloperRegister from "./DeveloperRegister";
import DeveloperHeader from "./DeveloperHeader";
import { getDeveloperSession, saveDeveloperSession } from "./auth";
import "./DeveloperAccount.css";

/**
 * US-W01 + US-W04: one developer account flow.
 *
 *   not signed in  -> registration form
 *   registration OK -> session saved -> developer space (header with Déconnexion)
 *   Déconnexion     -> session cleared -> back to the registration form
 *
 * Props:
 * - onRegister(payload): team's API call (optional; returns { user, token }).
 * - onLoginClick(): navigate to the existing login page (optional).
 * - onLoggedOut(): called after logout, e.g. navigate("/login") (optional).
 * - children: the existing developer pages, rendered under the header once signed in.
 */
export default function DeveloperAccount({ onRegister, onLoginClick, onLoggedOut, children }) {
  // Restores the session after a page refresh.
  const [session, setSession] = useState(() => getDeveloperSession());

  function handleRegistered(newSession) {
    saveDeveloperSession(newSession);
    setSession(newSession);
  }

  function handleLoggedOut() {
    // LogoutButton has already cleared the stored session.
    setSession(null);
    onLoggedOut?.();
  }

  if (!session) {
    return (
      <DeveloperRegister
        onRegister={onRegister}
        onRegistered={handleRegistered}
        onLoginClick={onLoginClick}
      />
    );
  }

  return (
    <div className="dw-dev-space">
      <DeveloperHeader user={session.user} onLoggedOut={handleLoggedOut} />
      <main className="dw-dev-main">
        {children ?? (
          <section className="dw-dev-welcome">
            <h1>Bienvenue, {session.user?.firstName || "développeur"} 👋</h1>
            <p>Votre compte développeur est créé. Les pages de votre espace s'afficheront ici.</p>
            {session.user?.demo && (
              <p className="dw-dev-demo">Mode démonstration : aucun compte réel n'a été enregistré.</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
