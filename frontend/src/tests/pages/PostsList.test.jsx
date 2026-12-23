import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PostsList from "../../pages/PostsList";
import developerService from "../../services/developerService";

vi.mock("../../services/developerService", () => ({
  default: { getPosts: vi.fn() },
}));

vi.mock("../../components/common/DashboardLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("../../components/developer/DeveloperLayout", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

describe("PostsList", () => {
  beforeEach(() => {
    developerService.getPosts.mockReset();
  });

  it("charge, recherche et pagine les postes", async () => {
    developerService.getPosts
      .mockResolvedValueOnce({
        content: [{
          id: "1",
          titre: "Développeur Java",
          description: "Spring API",
          datePublication: "2026-01-10T12:00:00",
          competences: ["Java"],
        }],
        totalPages: 2,
      })
      .mockResolvedValue({ content: [], totalPages: 2 });

    render(<MemoryRouter><PostsList /></MemoryRouter>);

    expect(await screen.findByText("Développeur Java")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Rechercher par titre"), {
      target: { value: "Java" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ex. Java"), {
      target: { value: "Spring" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Rechercher" }));

    await waitFor(() => {
      expect(developerService.getPosts).toHaveBeenCalledWith(
        expect.objectContaining({ titre: "Java", competence: "Spring", page: 0 }),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
    await waitFor(() => expect(developerService.getPosts).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1 }),
    ));
  });
});
