import React, { useState } from "react";
import { clearDeveloperSession } from "./auth";
import "./LogoutButton.css";

/**
 * US-W04: Frontend logout control.
 * Pass onLoggedOut to navigate to the existing login route after cleanup.
 */
export default function LogoutButton({ onLoggedOut, className = "" }) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function handleLogout() {
    setIsLoggingOut(true);
    clearDeveloperSession();

    // Navigation belongs to the host application (React Router or another router).
    if (typeof onLoggedOut === "function") {
      onLoggedOut();
    } else {
      // Safe fallback when no router callback is supplied.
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
