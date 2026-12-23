import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OrganizationPosteDetail from "../../pages/OrganizationPosteDetail";
import organizationService from "../../services/organizationService";

vi.mock("../../services/organizationService", () => ({
  default: {
    getMyPoste: vi.fn(),
    getSkills: vi.fn(),
    updatePoste: vi.fn(),
    deletePoste: vi.fn(),
  },
}));

vi.mock("../../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("../../components/organization/OrganizationLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

describe("OrganizationPosteDetail — US-W26 & US-W27", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    organizationService.getMyPoste.mockResolvedValue({
      id: "poste-1",
      titre: "Développeur Java",
      description: "Backend Spring Boot",
      exigences: [{ competenceId: "skill-1", statut: "OBLIGATOIRE", poids: 2 }],
    });
    organizationService.getSkills.mockResolvedValue({
      skills: [{ id: "skill-1", name: "Java" }],
    });
    organizationService.updatePoste.mockResolvedValue({
      id: "poste-1",
      titre: "Développeur Senior Java",
      description: "Backend Spring Boot + MongoDB",
      exigences: [{ competenceId: "skill-1", statut: "OBLIGATOIRE", poids: 2 }],
    });
    organizationService.deletePoste.mockResolvedValue({});
  });

  it("permet à l'organisation de modifier le poste (US-W26)", async () => {
    render(
      <MemoryRouter initialEntries={["/dashboard/organization/postes/poste-1"]}>
        <Routes>
          <Route
            path="/dashboard/organization/postes/:posteId"
            element={<OrganizationPosteDetail />}
          />
        </Routes>
      </MemoryRouter>,
    );

    const editButton = await screen.findByRole("button", { name: /Modifier/i });
    fireEvent.click(editButton);

    const titleInput = screen.getByLabelText(/Titre du poste/i);
    fireEvent.change(titleInput, { target: { value: "Développeur Senior Java" } });
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/i }));

    await waitFor(() =>
      expect(organizationService.updatePoste).toHaveBeenCalledWith("poste-1", {
        titre: "Développeur Senior Java",
        description: "Backend Spring Boot",
        exigences: [{ competenceId: "skill-1", statut: "OBLIGATOIRE" }],
      }),
    );
    expect(await screen.findByText("Développeur Senior Java")).toBeInTheDocument();
  });

  it("permet à l'organisation de supprimer le poste après confirmation (US-W27)", async () => {
    render(
      <MemoryRouter initialEntries={["/dashboard/organization/postes/poste-1"]}>
        <Routes>
          <Route
            path="/dashboard/organization/postes/:posteId"
            element={<OrganizationPosteDetail />}
          />
          <Route
            path="/dashboard/organization/postes"
            element={<div>Liste des postes</div>}
          />
        </Routes>
      </MemoryRouter>,
    );

    const deleteBtn = await screen.findByRole("button", { name: /Supprimer/i });
    fireEvent.click(deleteBtn);

    const confirmButtons = await screen.findAllByRole("button", { name: /Supprimer/i });
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => expect(organizationService.deletePoste).toHaveBeenCalledWith("poste-1"));
    expect(await screen.findByText("Liste des postes")).toBeInTheDocument();
  });
});
