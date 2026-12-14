# US-W45 — Postes publiés (espace administrateur)

Frontend React only. "Postes publiés" is a section of the admin area: `AdminLayout` provides the sidebar + topbar and renders `AdminPublishedPosts`.

Copy `admin-area/` into the team's `src/`.

```jsx
// inside the existing admin-protected route
<AdminLayout
  posts={posts}
  onDeletePost={(id) => api.deletePost(id)}
  adminName="Admin"
  extraSections={[ /* other admin pages: { id, label, icon, render } */ ]}
/>
```

Before merging:
- Without `posts`, sample data is shown; without `onDeletePost`, deletion only affects local demo state. Connect the real API.
- Admin logout is out of scope: pass a button via `topbarActions` if needed.
- Do not replace App.jsx, package.json, the router or global CSS.
