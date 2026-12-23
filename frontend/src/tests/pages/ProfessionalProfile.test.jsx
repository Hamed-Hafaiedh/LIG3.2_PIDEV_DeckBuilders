import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProfessionalProfile from "../../pages/ProfessionalProfile";
import developerService from "../../services/developerService";
import authService from "../../services/authService";

vi.mock("../../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("../../components/developer/DeveloperLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("../../services/authService", () => ({
  default: { getProfile: vi.fn() },
}));

vi.mock("../../services/developerService", () => ({
  default: { getProfessionalProfile: vi.fn() },
}));

const renderPage = () => render(
  <MemoryRouter><ProfessionalProfile /></MemoryRouter>,
);

describe("ProfessionalProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authService.getProfile.mockResolvedValue({
      prenom: "Youssef",
      nom: "Ben Ali",
      ville: "Sousse",
    });
  });

  it("affiche un profil professionnel existant", async () => {
    developerService.getProfessionalProfile.mockResolvedValue({
      biographie: "Développeur backend expérimenté.",
      langagesPrincipaux: ["Java", "Python"],
      competencesSupplementaires: ["Docker"],
    });

    renderPage();

    expect(await screen.findByText("Développeur backend expérimenté.")).toBeInTheDocument();
    expect(screen.getByText("Java")).toBeInTheDocument();
    expect(screen.getByText("Docker")).toBeInTheDocument();
  });

  it("affiche un profil vide quand aucun profil n'est renseigné", async () => {
    developerService.getProfessionalProfile.mockResolvedValue({
      biographie: "",
      langagesPrincipaux: [],
      competencesSupplementaires: [],
    });

    renderPage();

    expect(await screen.findByText("Aucune biographie renseignée.")).toBeInTheDocument();
    expect(screen.getAllByText("Modifier mon profil").length).toBeGreaterThan(0);
  });
});
