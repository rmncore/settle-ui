import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { DashboardShell, type DashboardNavSection, type DashboardShellProps } from "./dashboard-shell";

const Icon = () => <svg aria-hidden />;

const SECTIONS: DashboardNavSection[] = [
  {
    items: [
      { value: "inbox", label: "Inbox", icon: <Icon /> },
      { value: "issues", label: "My issues", icon: <Icon /> },
    ],
  },
  {
    label: "Projects",
    items: [
      { value: "web", label: "Web app", icon: <Icon /> },
      { value: "billing", label: "Billing", icon: <Icon />, href: "#billing" },
    ],
  },
];

function Shell(props: Partial<DashboardShellProps>) {
  return (
    <DashboardShell sections={SECTIONS} brand={{ name: "Tally", mark: <Icon /> }} {...props}>
      <p>Content</p>
    </DashboardShell>
  );
}

const item = (name: string) => screen.getByRole(name === "Billing" ? "link" : "button", { name });
const toggle = () => screen.getByRole("button", { name: "Sidebar" });
const surfaces = (c: HTMLElement) => c.querySelectorAll("[data-dashboard-surface]");
const tooltips = (c: HTMLElement) => c.querySelectorAll("[data-dashboard-tooltip]");

afterEach(() => mockMatchMedia((q) => q.includes("hover: hover")));

describe("DashboardShell", () => {
  it("renders a nav landmark with exactly the active item marked current", () => {
    render(<Shell defaultValue="issues" />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).toBeInTheDocument();
    expect(item("My issues")).toHaveAttribute("aria-current", "page");
    expect(nav.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    expect(screen.getByRole("list", { name: "Projects" })).toBeInTheDocument();
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("selects on click, reports once, and titles the page after the item", async () => {
    const onValueChange = vi.fn();
    render(<Shell defaultValue="inbox" onValueChange={onValueChange} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Inbox");
    await userEvent.click(item("Web app"));
    expect(item("Web app")).toHaveAttribute("aria-current", "page");
    expect(item("Inbox")).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Web app");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("web");
    await userEvent.click(item("Web app"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("only reports selection when controlled", async () => {
    const onValueChange = vi.fn();
    render(<Shell value="inbox" onValueChange={onValueChange} title="Overview" />);
    await userEvent.click(item("Billing"));
    expect(onValueChange).toHaveBeenCalledWith("billing");
    expect(item("Inbox")).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Overview");
  });

  it("toggles the sidebar with aria-expanded pointing at the panel", async () => {
    const onCollapsedChange = vi.fn();
    const { container } = render(<Shell onCollapsedChange={onCollapsedChange} />);
    const panel = container.querySelector("[data-dashboard-panel]")!;
    expect(toggle()).toHaveAttribute("aria-expanded", "true");
    expect(toggle()).toHaveAttribute("aria-controls", panel.id);
    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
    expect(onCollapsedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("only reports collapse when controlled, and follows a controlled value", async () => {
    const onCollapsedChange = vi.fn();
    const { unmount } = render(<Shell collapsed={false} onCollapsedChange={onCollapsedChange} />);
    await userEvent.click(toggle());
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(toggle()).toHaveAttribute("aria-expanded", "true");
    unmount();

    function Controlled() {
      const [collapsed, setCollapsed] = useState(false);
      return <Shell collapsed={collapsed} onCollapsedChange={setCollapsed} />;
    }
    render(<Controlled />);
    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps accessible names on every item when collapsed", () => {
    render(<Shell defaultCollapsed />);
    for (const name of ["Inbox", "My issues", "Web app", "Billing"]) expect(item(name)).toBeInTheDocument();
  });

  it("shows one tooltip for the focused item only when collapsed; Escape hides it", async () => {
    const user = userEvent.setup();
    const { container, unmount } = render(<Shell defaultCollapsed defaultValue="inbox" />);
    item("Inbox").focus();
    await waitFor(() => expect(tooltips(container)).toHaveLength(1));
    expect(tooltips(container)[0]).toHaveTextContent("Inbox");
    expect(tooltips(container)[0]).toHaveAttribute("aria-hidden", "true");

    item("Web app").focus();
    await waitFor(() => expect(tooltips(container)[0]).toHaveTextContent("Web app"));
    expect(tooltips(container)).toHaveLength(1);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(tooltips(container)).toHaveLength(0));
    unmount();

    const expanded = render(<Shell defaultValue="inbox" />);
    item("Inbox").focus();
    expect(tooltips(expanded.container)).toHaveLength(0);
  });

  it("keeps exactly one active surface through rapid changes", async () => {
    const { container } = render(<Shell defaultValue="inbox" />);
    const user = userEvent.setup();
    for (const name of ["My issues", "Web app", "Inbox", "Billing", "Web app"]) await user.click(item(name));
    await user.click(toggle());
    await user.click(toggle());
    expect(surfaces(container)).toHaveLength(1);
    expect(item("Web app").contains(surfaces(container)[0]!)).toBe(true);
  });

  it("clips the collapsed panel instead of resizing it", async () => {
    const html = renderToString(<Shell defaultCollapsed />);
    expect(html).toMatch(/clip-path:inset\(0px 176px 0px 0px\)/);
    expect(html).toMatch(/width:240px/);

    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = render(<Shell />);
    const panel = container.querySelector<HTMLElement>("[data-dashboard-panel]")!;
    await userEvent.click(toggle());
    await waitFor(() => expect(panel.style.clipPath).toBe("inset(0px 176px 0px 0px)"));
    expect(panel.style.width).toBe("240px");
    expect(container.querySelector<HTMLElement>("[data-dashboard-column]")!.style.width).toBe("64px");
  });

  it("spreads props and className onto the root", () => {
    render(<Shell className="custom" data-testid="root" />);
    expect(screen.getByTestId("root")).toHaveClass("custom");
  });
});
