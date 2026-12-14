import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TextField } from "./text-field";

describe("TextField", () => {
  it("labels the input and describes it with the help text", () => {
    render(<TextField label="Email" description="We'll send the receipt here." />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAccessibleDescription("We'll send the receipt here.");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("an error replaces the help text, marks the input invalid and is announced", () => {
    render(<TextField label="Email" description="Help" error="Enter a valid email address." />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a valid email address.");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address.");
  });

  it("shows one focus ring only while focused", async () => {
    const { container } = render(<TextField label="Email" />);
    expect(container.querySelector("[data-text-field-ring]")).toBeNull();
    await userEvent.click(screen.getByRole("textbox"));
    expect(container.querySelectorAll("[data-text-field-ring]")).toHaveLength(1);
  });

  it("passes input props through and keeps a reserved message line", () => {
    const { container } = render(<TextField label="Name" placeholder="Ada" className="custom" rootClassName="root" />);
    expect(screen.getByPlaceholderText("Ada")).toHaveClass("custom");
    expect(container.firstChild).toHaveClass("root");
    expect(container.querySelector(".min-h-5")).not.toBeNull();
  });
});
