import React from "react";
import LogoutButton from "./LogoutButton";

/** Header of the signed-in developer space: identity on the left, logout on the right. */
export default function DeveloperHeader({ user, onLoggedOut }) {
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Développeur";
  const initials = ((user?.firstName?.[0] || "") + (user?.lastName?.[0] || "")).toUpperCase() || "D";

  return (
    <header className="dw-dev-header">
      <span className="dw-dev-brand">DEVONDECK</span>
      <div className="dw-dev-user">
        <span className="dw-dev-avatar" aria-hidden="true">{initials}</span>
        <div className="dw-dev-identity">
          <strong>{fullName}</strong>
          <span>Développeur</span>
        </div>
        <LogoutButton onLoggedOut={onLoggedOut} />
      </div>
    </header>
  );
}
