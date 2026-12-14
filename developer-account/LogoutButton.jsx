import React, { useState } from "react";
import { clearDeveloperSession } from "./auth";
import "./LogoutButton.css";

/**
 * US-W04: Logout control. Clears the frontend session, then calls onLoggedOut.
 * Inside DeveloperAccount, onLoggedOut sends the user back to the sign-up screen.
 * Used alone (no callback), it falls back to redirecting to /login.
 */
export default function LogoutButton({ onLoggedOut, className = "" }) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function handleLogout() {
    setIsLoggingOut(true);
    clearDeveloperSession();

    if (typeof onLoggedOut === "function") {
      onLoggedOut();
    } else {
      window.location.assign("/login");
    }
  }

  return (
    <button
      type="button"
      className={`dw-logout-button ${className}`.trim()}
      onClick={handleLogout}
      disabled={isLoggingOut}
      aria-label="Se déconnecter"
    >
      <span aria-hidden="true">↪</span>
      {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
    </button>
  );
}
