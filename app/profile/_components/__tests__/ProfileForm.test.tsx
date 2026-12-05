import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ProfileForm } from "../ProfileForm";

const mockRefresh = vi.fn();
const mockUpdateProfileAction = vi.fn();
const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}));

vi.mock("../../actions", () => ({
  updateProfileAction: (...args: unknown[]) => mockUpdateProfileAction(...args),
}));

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

describe("ProfileForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders initial name, disabled email, and disables submit when unchanged", () => {
    render(<ProfileForm initialName="Youssef" email="youssef@example.com" />);

    const nameInput = screen.getByLabelText("Display Name") as HTMLInputElement;
    const emailInput = screen.getByLabelText("Email") as HTMLInputElement;
    const submitButton = screen.getByRole("button", { name: "Save changes" });

    expect(nameInput.value).toBe("Youssef");
    expect(emailInput.value).toBe("youssef@example.com");
    expect(emailInput).toBeDisabled();
    expect(submitButton).toBeDisabled();
  });

  it("submits updated name and refreshes router on success", async () => {
    mockUpdateProfileAction.mockResolvedValue({
      status: "success",
      message: "Profile updated",
    });

    render(<ProfileForm initialName="Youssef" email="youssef@example.com" />);

    const nameInput = screen.getByLabelText("Display Name");
    fireEvent.change(nameInput, { target: { value: "Youssef Ahmed" } });

    const submitButton = screen.getByRole("button", { name: "Save changes" });
    expect(submitButton).toBeEnabled();

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateProfileAction).toHaveBeenCalledWith({
        name: "Youssef Ahmed",
      });
      expect(mockToastSuccess).toHaveBeenCalledWith("Profile updated");
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });

  it("shows error toast when server action returns an error", async () => {
    mockUpdateProfileAction.mockResolvedValue({
      status: "error",
      message: "Name must be at least 2 characters",
    });

    render(<ProfileForm initialName="Youssef" email="youssef@example.com" />);

    fireEvent.change(screen.getByLabelText("Display Name"), {
      target: { value: "Y" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith(
        "Name must be at least 2 characters",
      );
      expect(mockRefresh).not.toHaveBeenCalled();
    });
  });
});
