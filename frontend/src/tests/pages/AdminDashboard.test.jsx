import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AdminDashboard from "../../pages/AdminDashboard";
import adminService from "../../services/adminService";

vi.mock("../../services/adminService", () => ({
  default: {
    getUsers: vi.fn(),
    getUserDetail: vi.fn(),
    updateUserStatus: vi.fn(),
    deleteUser: vi.fn(),
    getSkills: vi.fn(),
    createSkill: vi.fn(),
    deleteSkill: vi.fn(),
    getPosts: vi.fn(),
    deletePost: vi.fn(),
  },
}));

vi.mock("../../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

describe("AdminDashboard — US-W42", () => {
  beforeEach(() => {
    adminService.getUsers.mockResolvedValue({
      users: [
        {
          id: "dev-1",
          name: "Amine Guitouni",
          email: "amine@devondeck.tn",
          role: "developer",
          active: true,
        },
      ],
    });
    adminService.getSkills.mockResolvedValue({ skills: [] });
    adminService.getPosts.mockResolvedValue({ posts: [] });
    adminService.getUserDetail.mockResolvedValue({
      id: "dev-1",
      name: "Amine Guitouni",
      email: "amine@devondeck.tn",
      role: "developer",
      active: true,
      adresse: "Rue de la Liberté",
      ville: "Tunis",
      nom: "Guitouni",
      prenom: "Amine",
      biographie: "Développeur React & Java",
      langagesPrincipaux: ["Java", "JavaScript"],
      competencesSupplementaires: ["Spring Boot"],
    });
  });

  it("affiche la modale de détail d'un compte quand on clique sur Détails", async () => {
    render(<AdminDashboard />);

    const detailButton = await screen.findByRole("button", { name: /Détails/i });
    fireEvent.click(detailButton);

    await waitFor(() => expect(adminService.getUserDetail).toHaveBeenCalledWith("dev-1"));
    expect(await screen.findByText(/Développeur React & Java/i)).toBeInTheDocument();
    expect(screen.getByText(/Rue de la Liberté, Tunis/i)).toBeInTheDocument();
  });
});
