import React, { useState } from "react";
import AdminPublishedPosts from "./AdminPublishedPosts";
import "./AdminLayout.css";

/**
 * Admin area shell: sidebar navigation + content.
 * "Postes publiés" (US-W45) is a section of this area, reachable from the sidebar.
 *
 * Props:
 * - posts, onDeletePost: forwarded to the published-posts section.
 * - adminName: label shown in the topbar.
 * - topbarActions: optional node (e.g. the admin's logout button).
 * - extraSections: optional [{ id, label, icon, render }] to add the team's other
 *   admin pages (users, organizations...) to the same sidebar.
 *
 * Render this only inside the existing admin route, protected by the team's
 * admin authentication.
 */
export default function AdminLayout({
  posts,
  onDeletePost,
  adminName = "Administrateur",
  topbarActions = null,
  extraSections = [],
}) {
  const sections = [
    {
      id: "posts",
      label: "Postes publiés",
      icon: "▤",
      render: () => <AdminPublishedPosts posts={posts} onDeletePost={onDeletePost} />,
    },
    ...extraSections,
  ];
  const [activeId, setActiveId] = useState(sections[0].id);
  const active = sections.find((section) => section.id === activeId) || sections[0];

  return (
    <div className="dw-admin-shell">
      <aside className="dw-admin-sidebar">
        <span className="dw-admin-brand">DEVONDECK</span>
        <span className="dw-admin-area">Espace administrateur</span>
        <nav aria-label="Navigation administrateur">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`dw-admin-nav-item${section.id === active.id ? " is-active" : ""}`}
              aria-current={section.id === active.id ? "page" : undefined}
              onClick={() => setActiveId(section.id)}
            >
              <span aria-hidden="true">{section.icon || "•"}</span>
              {section.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="dw-admin-body">
        <header className="dw-admin-topbar">
          <span className="dw-admin-crumb">Administration / {active.label}</span>
          <div className="dw-admin-topbar-right">
            <span className="dw-admin-user">{adminName}</span>
            {topbarActions}
          </div>
        </header>
        <div className="dw-admin-content">{active.render()}</div>
      </div>
    </div>
  );
}
