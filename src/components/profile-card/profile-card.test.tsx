import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProfileCard } from "./profile-card";

describe("ProfileCard", () => {
  it("renders an article named by the person, initials and stats", () => {
    render(<ProfileCard name="Mira Okafor" subtitle="Designer" followers={2318} stats={[{ label: "Projects", value: 42 }]} />);
    expect(screen.getByRole("article", { name: "Mira Okafor" })).toBeInTheDocument();
    expect(screen.getByText("MO")).toBeInTheDocument();
    const followers = document.querySelector<HTMLElement>('[data-profile-stat="Followers"]')!;
    expect(within(followers).getByText("2,318")).toBeInTheDocument();
  });

  it("following toggles aria-pressed, keeps the name, and adds one follower", async () => {
    const user = userEvent.setup();
    const onFollowingChange = vi.fn();
    render(<ProfileCard name="Mira Okafor" followers={2318} onFollowingChange={onFollowingChange} />);
    const button = screen.getByRole("button", { name: "Follow Mira Okafor" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(onFollowingChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Follow Mira Okafor" })).toBe(button);
    const followers = document.querySelector<HTMLElement>('[data-profile-stat="Followers"]')!;
    expect(within(followers).getByText("2,319")).toBeInTheDocument();
  });

  it("uses compact numbers from 10,000", () => {
    render(<ProfileCard name="A B" followers={48200} />);
    expect(screen.getAllByText("48.2K").length).toBeGreaterThan(0);
  });
});
