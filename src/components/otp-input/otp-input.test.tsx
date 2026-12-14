import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OtpInput } from "./otp-input";

const boxes = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("[data-otp-box]")).map((b) => b.textContent);

describe("OtpInput", () => {
  it("renders one labelled one-time-code input and `length` decorative boxes", () => {
    const { container } = render(<OtpInput aria-label="Verification code" length={4} />);
    const input = screen.getByRole("textbox", { name: "Verification code" });
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(container.querySelectorAll("[data-otp-box]")).toHaveLength(4);
    expect(container.querySelector("[data-otp-box]")?.closest("[aria-hidden]")).not.toBeNull();
  });

  it("types into consecutive boxes and drops non-digits", async () => {
    const onValueChange = vi.fn();
    const { container } = render(<OtpInput aria-label="Code" onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("textbox"), "1a2 3");
    expect(boxes(container)).toEqual(["1", "2", "3", "", "", ""]);
    expect(onValueChange).toHaveBeenLastCalledWith("123");
  });

  it("accepts a pasted code with separators and calls onComplete once", async () => {
    const onComplete = vi.fn();
    const { container } = render(<OtpInput aria-label="Code" onComplete={onComplete} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("textbox"));
    await user.paste("482-913");
    expect(boxes(container)).toEqual(["4", "8", "2", "9", "1", "3"]);
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("482913");
    await user.keyboard("7"); // full: ignored
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("Backspace clears the last box", async () => {
    const { container } = render(<OtpInput aria-label="Code" defaultValue="12" />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("{Backspace}");
    expect(boxes(container)).toEqual(["1", "", "", "", "", ""]);
  });

  it("alphanumeric mode upper-cases and keeps letters", async () => {
    const { container } = render(<OtpInput aria-label="Code" mode="alphanumeric" length={4} />);
    await userEvent.type(screen.getByRole("textbox"), "ab-9z");
    expect(boxes(container)).toEqual(["A", "B", "9", "Z"]);
  });

  it("shows one focus surface on the next empty box only while focused", async () => {
    const { container } = render(<OtpInput aria-label="Code" defaultValue="12" />);
    expect(container.querySelectorAll("[data-otp-focus]")).toHaveLength(0);
    await userEvent.click(screen.getByRole("textbox"));
    const focus = container.querySelectorAll("[data-otp-focus]");
    expect(focus).toHaveLength(1);
    const third = container.querySelectorAll("[data-otp-box]")[2]!;
    expect(third.contains(focus[0]!)).toBe(true);
  });

  it("marks the input invalid", () => {
    render(<OtpInput aria-label="Code" invalid />);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });

  it("controlled: shows the given value and filters it", () => {
    const { container } = render(<OtpInput aria-label="Code" value="9x8" onValueChange={() => {}} length={3} />);
    expect(boxes(container)).toEqual(["9", "8", ""]);
  });
});
