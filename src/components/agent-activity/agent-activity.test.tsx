import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AgentActivity, type AgentStep } from "./agent-activity";

const WORKING: AgentStep[] = [
  { id: "a", label: "Reading your calendar", status: "done", duration: "0.8s" },
  { id: "b", label: "Searching flights to Lisbon", detail: "Compared 18 of 40 fares", status: "running" },
  { id: "c", label: "Checking hotels near Alfama", status: "pending" },
];
const DONE: AgentStep[] = WORKING.map((s) => ({ ...s, status: "done" as const }));

describe("AgentActivity", () => {
  it("marks the running step and shows its detail", () => {
    render(<AgentActivity title="Planning your trip" steps={WORKING} />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("Compared 18 of 40 fares")).toBeInTheDocument();
  });

  it("exposes each step's status as text", () => {
    render(<AgentActivity title="Planning your trip" steps={WORKING} />);
    expect(screen.getByText("Reading your calendar").textContent).toContain("done");
    expect(screen.getByText("Checking hotels near Alfama").textContent).toContain("waiting");
  });

  it("folds on finish, shows the summary and announces it", async () => {
    const { rerender } = render(<AgentActivity title="Planning your trip" steps={WORKING} summary="Found 3 itineraries" />);
    expect(screen.getByRole("button", { name: /Planning your trip/ })).toHaveAttribute("aria-expanded", "true");
    rerender(<AgentActivity title="Planning your trip" steps={DONE} summary="Found 3 itineraries" />);
    const header = screen.getByRole("button", { name: /Found 3 itineraries/ });
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Found 3 itineraries");
    await waitFor(() => expect(screen.queryByRole("list")).not.toBeInTheDocument());
  });

  it("keeps the user's choice through the finish", async () => {
    const { rerender } = render(<AgentActivity title="Planning your trip" steps={WORKING} />);
    const header = screen.getByRole("button");
    await userEvent.click(header);
    await userEvent.click(header);
    rerender(<AgentActivity title="Planning your trip" steps={DONE} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
  });

  it("stays open on error and announces the failed step", () => {
    const failed = WORKING.map((s) => (s.id === "b" ? { ...s, status: "error" as const } : s));
    render(<AgentActivity title="Planning your trip" steps={failed} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Stopped: Searching flights to Lisbon");
  });
});
