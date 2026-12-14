import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CommandMenu, matchScore } from "./command-menu";

describe("matchScore", () => {
  it("prefers prefix, then word start, then substring, then keywords", () => {
    expect(matchScore({ label: "Open settings" }, "open")).toBe(0);
    expect(matchScore({ label: "Open settings" }, "set")).toBe(1);
    expect(matchScore({ label: "Open settings" }, "ttin")).toBe(2);
    expect(matchScore({ label: "Open settings", keywords: ["preferences"] }, "pref")).toBe(3);
    expect(matchScore({ label: "Open settings" }, "zzz")).toBe(-1);
  });
});

describe("CommandMenu", () => {
  it("⌘K opens with focus in the search; typing filters; Enter runs; focus returns", async () => {
    const onInvite = vi.fn();
    render(
      <>
        <button type="button">Before</button>
        <CommandMenu
          commands={[
            { id: "new", label: "New document", group: "Create", onSelect: () => {} },
            { id: "invite", label: "Invite teammates", group: "Team", onSelect: onInvite },
          ]}
        />
      </>,
    );
    screen.getByRole("button", { name: "Before" }).focus();
    await userEvent.keyboard("{Control>}k{/Control}");
    const input = await screen.findByRole("combobox", { name: "Search commands" });
    expect(input).toHaveFocus();
    await userEvent.keyboard("inv");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("1 result");
    await userEvent.keyboard("{Enter}");
    expect(onInvite).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
  });

  it("arrows move the active option; empty state shows", async () => {
    render(
      <CommandMenu
        defaultOpen
        commands={[
          { id: "a", label: "Alpha", onSelect: () => {} },
          { id: "b", label: "Beta", onSelect: () => {} },
        ]}
      />,
    );
    const input = await screen.findByRole("combobox");
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: "Beta" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: "Alpha" })).toHaveAttribute("aria-selected", "true");
    await userEvent.type(input, "zzz");
    expect(screen.getByText("No results")).toBeInTheDocument();
  });
});
