import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PostDetail from "../../pages/PostDetail";
import developerService from "../../services/developerService";

vi.mock("../../services/developerService", () => ({
  default: {
    getPostDetail: vi.fn(),
    getPostSkillGap: vi.fn(),
    getPostApplicationStatus: vi.fn(),
    applyToPost: vi.fn(),
  },
}));

vi.mock("../../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("../../components/developer/DeveloperLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

describe("PostDetail", () => {
  beforeEach(() => {
    developerService.getPostDetail.mockReset();
    developerService.getPostSkillGap.mockReset();
    developerService.getPostApplicationStatus.mockReset();
    developerService.applyToPost.mockReset();
    developerService.getPostSkillGap.mockResolvedValue({
      posteId: "poste-1",
      nombreExigences: 1,
      nombreCompetencesPossedees: 1,
      pourcentageCorrespondance: 100,
      competencesCorrespondantes: [{
        competenceId: "skill-1",
        competence: "Java",
        statut: "OBLIGATOIRE",
        poids: 2,
      }],
      competencesManquantes: [],
    });
    developerService.getPostApplicationStatus.mockRejectedValue({
      response: { status: 404 },
    });
  });

  it("affiche le poste sélectionné et ses exigences", async () => {
    developerService.getPostDetail.mockResolvedValue({
      id: "poste-1",
      titre: "Développeur Java",
      description: "Développer des API Spring.",
      datePublication: "2026-01-10T12:00:00",
      exigences: [{
        competenceId: "skill-1",
        competence: "Java",
        statut: "OBLIGATOIRE",
        poids: 2,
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
