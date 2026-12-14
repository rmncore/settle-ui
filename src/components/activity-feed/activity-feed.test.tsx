import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ActivityFeed, type FeedItem } from "./activity-feed";

const ITEMS: FeedItem[] = [
  { id: "2", actor: "Maya Chen", action: "merged", target: "#482 Faster image uploads", time: "2m ago", group: "Today" },
  { id: "1", actor: "Tomás Ruiz", action: "commented on", target: "Q1 roadmap", detail: "Can we move search earlier?", time: "Yesterday", group: "Yesterday" },
];
const NEW: FeedItem = { id: "3", actor: "Priya Nair", action: "deployed", target: "web 4.18.0", time: "now", group: "Today" };

const scroller = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-feed-scroller]")!;

describe("ActivityFeed", () => {
  it("renders items and day headings", () => {
    render(<ActivityFeed items={ITEMS} />);
    expect(screen.getByText("Maya Chen")).toBeInTheDocument();
    expect(screen.getByText("#482 Faster image uploads")).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText("Yesterday", { selector: "p" })).toBeInTheDocument();
  });

  it("shows new items at once with a wash while at the top", async () => {
    const { container, rerender } = render(<ActivityFeed items={ITEMS} />);
    rerender(<ActivityFeed items={[NEW, ...ITEMS]} />);
    expect(screen.getByText("Priya Nair")).toBeInTheDocument();
    await waitFor(() => expect(container.querySelector("[data-feed-fresh]")).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: /new update/ })).not.toBeInTheDocument();
  });

  it("holds new items behind a pill while scrolled down, then reveals them", async () => {
    const { container, rerender } = render(<ActivityFeed items={ITEMS} />);
    const el = scroller(container);
    el.scrollTop = 200;
    fireEvent.scroll(el);
    rerender(<ActivityFeed items={[NEW, ...ITEMS]} />);
    expect(screen.queryByText("Priya Nair")).not.toBeInTheDocument();
    const pill = screen.getByRole("button", { name: "1 new update" });
    expect(screen.getByRole("status")).toHaveTextContent("1 new update");
    await userEvent.click(pill);
    expect(screen.getByText("Priya Nair")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("button", { name: /new update/ })).not.toBeInTheDocument());
  });

  it("shows an empty state", () => {
    render(<ActivityFeed items={[]} />);
    expect(screen.getByText("Nothing has happened yet.")).toBeInTheDocument();
  });
});
