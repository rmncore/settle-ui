import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DependencyTrace, type TraceNode } from "./dependency-trace";

const NODES: TraceNode[] = [
  { id: "web", label: "web", dependsOn: ["checkout"] },
  { id: "admin", label: "admin", dependsOn: ["reports"] },
  { id: "checkout", label: "checkout-api", dependsOn: ["payments", "inventory"] },
  { id: "reports", label: "reports", dependsOn: ["postgres"] },
  { id: "payments", label: "payments", status: "degraded", detail: "p95 840 ms", dependsOn: ["postgres"] },
  { id: "inventory", label: "inventory", dependsOn: ["postgres"] },
  { id: "postgres", label: "postgres" },
];

const node = (container: HTMLElement, id: string) => container.querySelector<HTMLElement>(`[data-trace-node="${id}"]`)!;

describe("DependencyTrace", () => {
  it("places nodes in columns by dependency depth", () => {
    render(<DependencyTrace nodes={NODES} />);
    const columns = screen.getAllByRole("list");
    expect(columns).toHaveLength(4);
    expect(columns[0]).toHaveTextContent("web");
    expect(columns[3]).toHaveTextContent("postgres");
  });

  it("pins a trace: upstream and downstream stay lit, the rest dims", async () => {
    const onValueChange = vi.fn();
    const { container } = render(<DependencyTrace nodes={NODES} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: /checkout-api/ }));
    expect(onValueChange).toHaveBeenCalledWith("checkout");
    for (const id of ["web", "checkout", "payments", "inventory", "postgres"]) {
      expect(node(container, id)).toHaveAttribute("data-in-trace");
    }
    expect(node(container, "admin")).not.toHaveAttribute("data-in-trace");
    expect(node(container, "reports")).not.toHaveAttribute("data-in-trace");
    expect(screen.getByRole("button", { name: /checkout-api/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("summarises the trace", async () => {
    render(<DependencyTrace nodes={NODES} defaultValue="checkout" />);
    expect(screen.getByText(/relies on 3 services/)).toHaveTextContent("checkout-api relies on 3 services · 1 service relies on it");
  });

  it("moves focus with arrow keys and unpins with Escape", async () => {
    const onValueChange = vi.fn();
    render(<DependencyTrace nodes={NODES} defaultValue="web" onValueChange={onValueChange} />);
    screen.getByRole("button", { name: /^web/ }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: /^admin/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: /^reports/ })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it("states status in text", () => {
    render(<DependencyTrace nodes={NODES} />);
    expect(screen.getByRole("button", { name: /payments/ })).toHaveTextContent("Degraded · p95 840 ms");
  });
});
