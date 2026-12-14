import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { HoldToConfirm } from "./hold-to-confirm";

const wait = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));
const button = () => screen.getByRole("button", { name: /delete/i });

describe("HoldToConfirm", () => {
  it("does nothing on a quick click", async () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirm onConfirm={onConfirm}>Hold to delete</HoldToConfirm>);
    await userEvent.click(button());
    await wait(80);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirms exactly once after holding Space for the full duration", async () => {
    const onConfirm = vi.fn();
    render(
      <HoldToConfirm onConfirm={onConfirm} holdDuration={0.05} confirmedLabel="Deleted" resetAfter={null}>
        Hold to delete
      </HoldToConfirm>,
    );
    fireEvent.keyDown(button(), { key: " " });
    fireEvent.keyDown(button(), { key: " ", repeat: true });
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    fireEvent.keyUp(button(), { key: " " });
    await wait(80);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Deleted");
  });

  it("cancels when released early", async () => {
    const onConfirm = vi.fn();
    render(
      <HoldToConfirm onConfirm={onConfirm} holdDuration={0.3}>
        Hold to delete
      </HoldToConfirm>,
    );
    fireEvent.pointerDown(button(), { button: 0, isPrimary: true });
    await wait(60);
    fireEvent.pointerUp(button(), { button: 0, isPrimary: true });
    await wait(400);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("cancels when the pointer leaves", async () => {
    const onConfirm = vi.fn();
    render(
      <HoldToConfirm onConfirm={onConfirm} holdDuration={0.15}>
        Hold to delete
      </HoldToConfirm>,
    );
    fireEvent.pointerDown(button(), { button: 0, isPrimary: true });
    await wait(30);
    fireEvent.pointerLeave(button(), { isPrimary: true });
    await wait(250);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("does not re-render React per frame while holding", async () => {
    const onRender = vi.fn();
    render(
      <Profiler id="hold" onRender={onRender}>
        <HoldToConfirm onConfirm={() => {}} holdDuration={1}>
          Hold to delete
        </HoldToConfirm>
      </Profiler>,
    );
    const baseline = onRender.mock.calls.length;
    fireEvent.pointerDown(button(), { button: 0, isPrimary: true });
    await wait(250);
    fireEvent.pointerUp(button(), { button: 0, isPrimary: true });
    expect(onRender.mock.calls.length - baseline).toBeLessThanOrEqual(1);
  });

  it("links a hold hint via aria-describedby", () => {
    render(<HoldToConfirm onConfirm={() => {}}>Hold to delete</HoldToConfirm>);
    expect(button()).toHaveAccessibleDescription("Press and hold to confirm");
  });

  it("uses opacity instead of a wipe under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = render(<HoldToConfirm onConfirm={() => {}}>Hold to delete</HoldToConfirm>);
    const fill = container.querySelector<HTMLElement>("[data-hold-fill]")!;
    expect(fill.style.clipPath).toBe("none");
    expect(fill.style.opacity).toBe("0");
    mockMatchMedia((q) => q.includes("hover: hover"));
  });
});
