import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Login, validateLogin } from "./login";

describe("validateLogin", () => {
  it("requires a well-formed email and a password", () => {
    expect(validateLogin({ email: "", password: "" })).toEqual({ email: "Enter your email address", password: "Enter your password" });
    expect(validateLogin({ email: "mira@", password: "x" }).email).toMatch(/doesn't look/);
    expect(validateLogin({ email: "mira@fieldwork.app", password: "x" })).toEqual({});
  });
});

describe("Login", () => {
  it("shows field errors and focuses the first invalid field without submitting", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Login onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("submits values and shows success", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<Login onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText("Email"), " mira@fieldwork.app ");
    await user.type(screen.getByLabelText("Password"), "fieldwork");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onSubmit).toHaveBeenCalledWith({ email: "mira@fieldwork.app", password: "fieldwork", remember: true });
    await waitFor(() => expect(document.querySelector('[data-status="success"]')).toBeInTheDocument());
  });

  it("shows the thrown message in a reserved line and clears it on edit", async () => {
    const user = userEvent.setup();
    render(<Login onSubmit={() => Promise.reject(new Error("That email and password don't match."))} />);
    await user.type(screen.getByLabelText("Email"), "mira@fieldwork.app");
    await user.type(screen.getByLabelText("Password"), "nope");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("That email and password don't match.");
    await user.type(screen.getByLabelText("Password"), "x");
    await waitFor(() => expect(document.querySelector("[data-login-error]")).not.toBeInTheDocument());
  });

  it("the password toggle reveals the text", async () => {
    const user = userEvent.setup();
    render(<Login onSubmit={vi.fn()} />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Show password" })).toHaveAttribute("aria-pressed", "true");
  });
});
