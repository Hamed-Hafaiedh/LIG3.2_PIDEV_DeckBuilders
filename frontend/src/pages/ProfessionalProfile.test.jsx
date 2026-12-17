import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProfessionalProfile from "./ProfessionalProfile";
import developerService from "../services/developerService";

vi.mock("../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("../services/developerService", () => ({
  default: {
    getProfessionalProfile: vi.fn(),
  },
}));

const renderPage = () =>
  render(
    <MemoryRouter>
      <ProfessionalProfile />
    </MemoryRouter>,
  );

describe("ProfessionalProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("affiche un profil professionnel existant", async () => {
    developerService.getProfessionalProfile.mockResolvedValue({
      biographie: "Développeur backend expérimenté.",
      langagesPrincipaux: ["Java", "Python"],
      competencesSupplementaires: ["Docker"],
    });

    renderPage();

    expect(
      await screen.findByText("Développeur backend expérimenté."),
    ).toBeInTheDocument();
    expect(screen.getByText("Java")).toBeInTheDocument();
    expect(screen.getByText("Docker")).toBeInTheDocument();
  });

  it("affiche l'état vide quand le profil n'est pas renseigné", async () => {
    developerService.getProfessionalProfile.mockResolvedValue({
      biographie: "",
      langagesPrincipaux: [],
      competencesSupplementaires: [],
    });

    renderPage();

    expect(
      await screen.findByText("Profil professionnel non renseigné"),
    ).toBeInTheDocument();
    expect(screen.getByText("Renseigner mon profil")).toBeInTheDocument();
  });
});
