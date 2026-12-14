import React, { useMemo, useState } from "react";
import "./AdminPublishedPosts.css";

/**
 * US-W45: Admin consultation of published posts (frontend only).
 * This is a SECTION of the admin area: it is rendered inside AdminLayout
 * (sidebar + topbar), not as a standalone page.
 *
 * Props:
 * - posts: optional array supplied by the existing app/API.
 * - onDeletePost(postId): optional callback to request moderation/deletion.
 *
 * Without `posts`, demonstration data is shown. Deleting in demo mode only
 * updates this component's local state; it does not delete anything remotely.
 */
const DEMO_POSTS = [
  {
    id: "JOB-001",
    title: "Développeur Frontend React",
    organization: "TechNova",
    location: "Tunis",
    type: "Temps plein",
    publishedAt: "2026-11-18",
    description: "Développer et maintenir des interfaces web avec React.",
    skills: ["React", "JavaScript", "CSS"],
    status: "Publié",
  },
  {
    id: "JOB-002",
    title: "Développeur Backend Node.js",
    organization: "DigitalWorks",
    location: "Bizerte",
    type: "Stage",
    publishedAt: "2026-11-21",
    description: "Participer au développement de services REST et à leur maintenance.",
    skills: ["Node.js", "Express", "MongoDB"],
    status: "Publié",
  },
  {
    id: "JOB-003",
    title: "Data Analyst Junior",
    organization: "InsightLab",
    location: "Hybride",
    type: "Temps plein",
    publishedAt: "2026-11-25",
    description: "Analyser les données et produire des tableaux de bord décisionnels.",
    skills: ["SQL", "Power BI", "Python"],
    status: "Publié",
  },
];

export default function AdminPublishedPosts({
  posts: suppliedPosts,
  onDeletePost,
}) {
  const [demoPosts, setDemoPosts] = useState(DEMO_POSTS);
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [notice, setNotice] = useState("");

  const posts = suppliedPosts ?? demoPosts;

  const visiblePosts = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return posts.filter((post) => {
      const isPublished = !post.status || String(post.status).toLowerCase() === "publié"
        || String(post.status).toLowerCase() === "published";
      const searchable = [
        post.title,
        post.organization,
        post.location,
        ...(post.skills || []),
      ].join(" ").toLowerCase();
      return isPublished && (!normalized || searchable.includes(normalized));
    });
  }, [posts, search]);

  async function handleDelete(post) {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le poste « ${post.title} » ?`
    );
    if (!confirmed) return;

    try {
      if (typeof onDeletePost === "function") {
        await onDeletePost(post.id);
      } else if (suppliedPosts === undefined) {
        setDemoPosts((current) => current.filter((item) => item.id !== post.id));
      } else {
        setNotice("Aucune action de suppression n'est connectée au service de l'application.");
        return;
      }
      if (selectedPost?.id === post.id) setSelectedPost(null);
      setNotice("Action de suppression transmise.");
    } catch (error) {
      setNotice(error?.message || "La suppression a échoué.");
    }
  }

  return (
    <section className="dw-admin-posts">
      <header className="dw-admin-posts-header">
        <div>
          <h1>Postes publiés</h1>
          <p>Consultez les offres publiées sur DevOnDeck et modérez les contenus inappropriés.</p>
        </div>
        <div className="dw-admin-count">
          <strong>{visiblePosts.length}</strong>
          <span>poste(s) affiché(s)</span>
        </div>
      </header>

      <section className="dw-admin-toolbar" aria-label="Recherche des postes">
        <label htmlFor="dw-post-search">Rechercher un poste</label>
        <input
          id="dw-post-search"
          type="search"
          placeholder="Titre, organisation, ville ou compétence..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>

      {notice && <p className="dw-admin-notice" role="status">{notice}</p>}

      <section className="dw-admin-table-wrap">
        <table className="dw-admin-table">
          <thead>
            <tr>
              <th>Poste</th>
              <th>Organisation</th>
              <th>Localisation</th>
              <th>Date de publication</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visiblePosts.map((post) => (
              <tr key={post.id}>
                <td>
                  <strong>{post.title}</strong>
                  <span className="dw-admin-subtext">{post.type || "Non précisé"}</span>
                </td>
                <td>{post.organization || "—"}</td>
                <td>{post.location || "—"}</td>
                <td>{post.publishedAt || "—"}</td>
                <td><span className="dw-admin-status">{post.status || "Publié"}</span></td>
                <td>
                  <div className="dw-admin-actions">
                    <button type="button" className="dw-admin-view" onClick={() => setSelectedPost(post)}>
                      Détails
                    </button>
                    <button type="button" className="dw-admin-delete" onClick={() => handleDelete(post)}>
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {visiblePosts.length === 0 && (
              <tr><td colSpan="6" className="dw-admin-empty">Aucun poste publié correspondant à votre recherche.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      {selectedPost && (
        <div className="dw-admin-modal-backdrop" role="presentation" onClick={() => setSelectedPost(null)}>
          <section
            className="dw-admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dw-post-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="dw-admin-modal-close" type="button" onClick={() => setSelectedPost(null)} aria-label="Fermer">
              ×
            </button>
            <span className="dw-admin-eyebrow">DÉTAIL DU POSTE</span>
            <h2 id="dw-post-detail-title">{selectedPost.title}</h2>
            <p className="dw-admin-modal-org">{selectedPost.organization}</p>
            <p>{selectedPost.description || "Aucune description disponible."}</p>
            <h3>Compétences recherchées</h3>
            <div className="dw-admin-skills">
              {(selectedPost.skills || []).length
                ? selectedPost.skills.map((skill) => <span key={skill}>{skill}</span>)
                : <span>Non précisées</span>}
            </div>
          </section>
        </div>
      )}
      <p className="dw-admin-demo-note">
        {suppliedPosts === undefined
          ? "Données de démonstration : remplacez-les par les postes retournés par le service existant."
          : "Les données sont fournies par le composant parent."}
      </p>
    </section>
  );
}
