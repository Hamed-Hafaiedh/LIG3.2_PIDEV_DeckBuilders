import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PostDetail from "./PostDetail";
import developerService from "../services/developerService";

vi.mock("../services/developerService", () => ({
  default: { getPostDetail: vi.fn() },
}));

vi.mock("../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

describe("PostDetail", () => {
  beforeEach(() => {
    developerService.getPostDetail.mockReset();
  });

  it("shows the selected post and its requirements", async () => {
    developerService.getPostDetail.mockResolvedValue({
      id: "poste-1",
      titre: "Développeur Java",
      description: "Développer des API Spring.",
      datePublication: "2026-01-10T12:00:00",
      exigences: [{
        competenceId: "skill-1",
        competence: "Java",
        statut: "OBLIGATOIRE",
        poids: 80,
      }],
    });

    render(
      <MemoryRouter initialEntries={["/dashboard/developer/postes/poste-1"]}>
        <Routes>
          <Route path="/dashboard/developer/postes/:id" element={<PostDetail />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Développeur Java")).toBeInTheDocument();
    expect(screen.getByText("Développer des API Spring.")).toBeInTheDocument();
    await waitFor(() => expect(developerService.getPostDetail).toHaveBeenCalledWith("poste-1"));
  });
});
