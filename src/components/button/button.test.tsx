import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { Button } from "./button";

const Icon = () => <svg data-testid="icon" />;

describe("Button", () => {
  it("is a type=button with its label as the accessible name", () => {
    render(<Button>Save changes</Button>);
    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-variant", "primary");
  });

  it("calls onClick when pressed", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("while loading: stays focusable, blocks clicks, announces, and keeps its name", async () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingLabel="Saving" onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    button.focus();
    expect(button).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Saving");
  });

  it("swaps the leading icon for the spinner when loading", () => {
    const { rerender, container } = render(<Button icon={<Icon />}>Upload</Button>);
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(container.querySelector("[data-spinner]")).toBeNull();
    rerender(
      <Button icon={<Icon />} loading>
        Upload
      </Button>,
    );
    expect(container.querySelector("[data-spinner]")).not.toBeNull();
  });

  it("does not spin the spinner under reduced motion", () => {
    act(() => mockMatchMedia((q) => q.includes("reduce")));
    const { container } = render(<Button loading>Save</Button>);
    expect(container.querySelector("[data-spinner]")?.getAttribute("class")).not.toMatch(/su-spin/);
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });

  it("respects disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("spreads props and className onto the button", () => {
    render(
      <Button className="custom" data-testid="b" type="submit">
        Go
      </Button>,
    );
    const b = screen.getByTestId("b");
    expect(b).toHaveClass("custom");
    expect(b).toHaveAttribute("type", "submit");
  });
});
