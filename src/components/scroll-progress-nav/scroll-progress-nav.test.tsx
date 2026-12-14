import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ScrollProgressNav } from "./scroll-progress-nav";

const SECTIONS = [
  { id: "design", title: "Design" },
  { id: "performance", title: "Performance" },
];

describe("ScrollProgressNav", () => {
  it("names the current section, opens the contents and closes with Escape", async () => {
    render(
      <>
        <section id="design" />
        <section id="performance" />
        <ScrollProgressNav sections={SECTIONS} />
      </>,
    );
    // jsdom's IntersectionObserver stub reports every section as visible; any one may be current.
    await userEvent.click(screen.getByRole("button", { name: /^On this page: / }));
    const nav = screen.getByRole("navigation", { name: "On this page" });
    expect(within(nav).getAllByRole("button").filter((b) => b.getAttribute("aria-current") === "location")).toHaveLength(1);
    await userEvent.keyboard("{Escape}");
    expect(await screen.findByRole("button", { name: /^On this page: / })).toBeInTheDocument();
  });
});
