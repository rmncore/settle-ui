import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./switch";

describe("Switch", () => {
  it("is a switch with aria-checked reflecting state", () => {
    render(<Switch aria-label="Wi-Fi" defaultChecked />);
    expect(screen.getByRole("switch", { name: "Wi-Fi" })).toHaveAttribute("aria-checked", "true");
  });

  it("toggles on click and reports each change", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole("switch");
    await userEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    await userEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "false");
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("toggles with Space and Enter", async () => {
    render(<Switch aria-label="Wi-Fi" />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("stays put when controlled without a new value", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" checked={false} onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("follows a controlled value", async () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return <Switch aria-label="Wi-Fi" checked={on} onCheckedChange={setOn} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("a drag past halfway turns it on, and the click that ends the drag is ignored", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole("switch");
    fireEvent.pointerDown(sw, { clientX: 0, button: 0, isPrimary: true, pointerId: 1 });
    fireEvent.pointerMove(sw, { clientX: 8, isPrimary: true, pointerId: 1 });
    fireEvent.pointerMove(sw, { clientX: 16, isPrimary: true, pointerId: 1 });
    fireEvent.pointerUp(sw, { clientX: 16, isPrimary: true, pointerId: 1 });
    fireEvent.click(sw);
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(sw).toHaveAttribute("aria-checked", "true");
  });

  it("a short drag back below halfway leaves it off", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole("switch");
    fireEvent.pointerDown(sw, { clientX: 0, button: 0, isPrimary: true, pointerId: 1 });
    fireEvent.pointerMove(sw, { clientX: 7, isPrimary: true, pointerId: 1 });
    fireEvent.pointerUp(sw, { clientX: 7, isPrimary: true, pointerId: 1 });
    fireEvent.click(sw);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("does nothing when disabled", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("spreads props and className onto the button", () => {
    render(<Switch aria-label="Wi-Fi" className="custom" data-testid="s" />);
    expect(screen.getByTestId("s")).toHaveClass("custom");
  });
});
