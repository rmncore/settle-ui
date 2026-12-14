import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SignUp, defaultRules, strength } from "./sign-up";

describe("strength", () => {
  it("scores by the share of rules passed", () => {
    expect(strength("", defaultRules)).toBe(0);
    expect(strength("abcdefgh", defaultRules)).toBe(1);
    expect(strength("abcdefgH", defaultRules)).toBe(2);
    expect(strength("abcdefgH1", defaultRules)).toBe(3);
    expect(strength("abcdefgH1!", defaultRules)).toBe(4);
  });
});

describe("SignUp", () => {
  it("ticks rules off and fills the meter as the password improves", async () => {
    const user = userEvent.setup();
    render(<SignUp onSubmit={vi.fn()} />);
    const password = screen.getByLabelText("Password");
    await user.type(password, "abcdefgH1");
    expect(document.querySelector('[data-rule="length"]')).toHaveAttribute("data-met");
    expect(document.querySelector('[data-rule="symbol"]')).not.toHaveAttribute("data-met");
    expect(document.querySelector("[data-strength]")).toHaveAttribute("data-strength", "3");
    expect(screen.getByText("Good")).toBeInTheDocument();
    await user.type(password, "!");
    expect(screen.getByText("Strong")).toBeInTheDocument();
    expect(screen.getAllByText(/Done:/)).toHaveLength(4);
  });

  it("requires every field and the terms", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignUp onSubmit={onSubmit} terms="I agree to the Terms" />);
    await user.type(screen.getByLabelText("Name"), "Mira");
    await user.type(screen.getByLabelText("Email"), "mira@fieldwork.app");
    await user.type(screen.getByLabelText("Password"), "abcdefgH1!");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Please accept the terms");
    await user.click(screen.getByRole("checkbox", { name: "I agree to the Terms" }));
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Mira", email: "mira@fieldwork.app", password: "abcdefgH1!" });
    await waitFor(() => expect(document.querySelector('[data-status="success"]')).toBeInTheDocument());
  });

  it("focuses the password when it misses rules", async () => {
    const user = userEvent.setup();
    render(<SignUp onSubmit={vi.fn()} />);
    await user.type(screen.getByLabelText("Name"), "Mira");
    await user.type(screen.getByLabelText("Email"), "mira@fieldwork.app");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(screen.getByLabelText("Password")).toHaveFocus();
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
  });
});
