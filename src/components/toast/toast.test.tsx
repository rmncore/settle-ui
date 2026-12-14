import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toast, Toaster } from "./toast";

const toasts = () => Array.from(document.querySelectorAll<HTMLElement>("[data-toast]"));

describe("Toast", () => {
  afterEach(() => {
    act(() => toast.dismiss());
    vi.useRealTimers();
  });

  it("renders inside a labelled landmark and announces through one live region", () => {
    render(<Toaster />);
    act(() => {
      toast({ title: "Message archived", description: "Moved to Archive." });
    });
    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Message archived. Moved to Archive.");
    expect(toasts()).toHaveLength(1);
  });

  it("stacks newest in front (depth 0)", () => {
    render(<Toaster />);
    act(() => {
      toast({ title: "First" });
      toast({ title: "Second" });
    });
    const [first, second] = toasts();
    expect(first).toHaveAttribute("data-depth", "1");
    expect(second).toHaveAttribute("data-depth", "0");
    expect(second).toHaveTextContent("Second");
  });

  it("dismisses itself after its duration", () => {
    vi.useFakeTimers();
    render(<Toaster />);
    act(() => {
      toast({ title: "Saved", duration: 2 });
    });
    act(() => vi.advanceTimersByTime(1900));
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("pauses while hovered and resumes with the time that was left", () => {
    vi.useFakeTimers();
    render(<Toaster />);
    act(() => {
      toast({ title: "Saved", duration: 2 });
    });
    act(() => vi.advanceTimersByTime(1500));
    const list = toasts()[0]!.parentElement!;
    fireEvent.pointerEnter(list, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    fireEvent.pointerLeave(list, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(400));
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("runs the action, then dismisses", async () => {
    const onUndo = vi.fn();
    render(<Toaster />);
    act(() => {
      toast({ title: "Message archived", action: { label: "Undo", onClick: onUndo } });
    });
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("has a dismiss button and Escape dismisses a focused toast", async () => {
    render(<Toaster />);
    act(() => {
      toast({ title: "One" });
      toast({ title: "Two" });
    });
    const front = toasts()[1]!;
    await userEvent.click(within(front).getByRole("button", { name: "Dismiss" }));
    expect(screen.getByRole("status")).toHaveTextContent("One");
    const remaining = toasts().find((t) => t.textContent?.includes("One"))!;
    remaining.focus();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("replaces a toast in place when the id is reused", () => {
    render(<Toaster />);
    act(() => {
      toast({ id: "upload", title: "Uploading…" });
      toast({ id: "upload", title: "Uploaded" });
    });
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]).toHaveTextContent("Uploaded");
  });

  it("hides toasts beyond the visible stack from assistive tech while collapsed", () => {
    render(<Toaster />);
    act(() => {
      for (const t of ["A", "B", "C", "D"]) toast({ title: t });
    });
    expect(toasts()[0]).toHaveAttribute("inert");
    expect(toasts()[1]).not.toHaveAttribute("inert");
  });
});
