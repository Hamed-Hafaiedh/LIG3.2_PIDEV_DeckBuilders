import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PostsList from "../../pages/PostsList";
import developerService from "../../services/developerService";

vi.mock("../../services/developerService", () => ({
  default: { getApplications: vi.fn() },
}));

vi.mock("../../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("../../components/developer/DeveloperLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

describe("PostsList", () => {
  beforeEach(() => {
    developerService.getApplications.mockReset();
  });

  it("charge les candidatures du développeur", async () => {
    developerService.getApplications.mockResolvedValue([{
      id: "application-1",
      posteId: "1",
      statut: "ENVOYEE",
      dateCandidature: "2026-01-10T12:00:00",
    }]);

    render(<MemoryRouter><PostsList /></MemoryRouter>);

    expect(await screen.findByText("Offre 1")).toBeInTheDocument();
    expect(screen.getByText(/ENVOYEE/)).toBeInTheDocument();
  });
});
