import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dock, falloff } from "./dock";

function Apps({ onRender }: { onRender?: () => void }) {
  const dock = (
    <Dock.Root aria-label="Apps">
      <Dock.Item label="Mail" href="/mail" active>
        <svg />
      </Dock.Item>
      <Dock.Item label="Notes">
        <svg />
      </Dock.Item>
      <Dock.Item label="Music">
        <svg />
      </Dock.Item>
    </Dock.Root>
  );
  return onRender ? (
    <Profiler id="dock" onRender={onRender}>
      {dock}
    </Profiler>
  ) : (
    dock
  );
}

describe("falloff", () => {
  it("is 1 at the centre, 0 at the radius, and monotonic between", () => {
    expect(falloff(0, 2.5)).toBe(1);
    expect(falloff(2.5, 2.5)).toBe(0);
    expect(falloff(5, 2.5)).toBe(0);
    expect(falloff(0.5, 2.5)).toBeGreaterThan(falloff(1.5, 2.5));
  });
});

describe("Dock", () => {
  it("renders a named nav with a named control per item", () => {
    render(<Apps />);
    const nav = screen.getByRole("navigation", { name: "Apps" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mail" })).toHaveAttribute("href", "/mail");
    expect(screen.getByRole("button", { name: "Notes" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("marks the active link as the current page", () => {
    render(<Apps />);
    expect(screen.getByRole("link", { name: "Mail" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Notes" })).not.toHaveAttribute("aria-current");
  });

  it("shows a label on focus and hides it on blur", async () => {
    const { container } = render(<Apps />);
    const user = userEvent.setup();
    await user.tab();
    expect(container.querySelector("[data-dock-label]")).toHaveTextContent("Mail");
    await user.tab();
    await waitFor(() =>
      expect(
        Array.from(container.querySelectorAll("[data-dock-label]")).map((n) => n.textContent),
      ).toEqual(["Notes"]),
    );
  });

  it("does not re-render React when the pointer moves", () => {
    const onRender = vi.fn();
    render(<Apps onRender={onRender} />);
    const list = screen.getByRole("list");
    fireEvent.pointerEnter(list, { clientX: 10, pointerType: "mouse" });
    const baseline = onRender.mock.calls.length;
    for (let x = 10; x < 200; x += 10) fireEvent.pointerMove(list, { clientX: x, pointerType: "mouse" });
    expect(onRender.mock.calls.length).toBe(baseline);
  });
});
