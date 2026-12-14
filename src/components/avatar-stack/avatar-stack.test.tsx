import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AvatarStack } from "./avatar-stack";

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Linus Torvalds", "Radia Perlman"].map((name) => ({ name }));

describe("AvatarStack", () => {
  it("shows up to max, names everyone shown, and summarises the rest", () => {
    render(<AvatarStack people={PEOPLE} max={4} />);
    expect(screen.getByRole("list", { name: "6 people" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
    expect(screen.getByText("and 2 more")).toBeInTheDocument();
    expect(screen.getByText("AL")).toHaveAttribute("aria-hidden");
  });

  it("uses photos with alt text when given", () => {
    render(<AvatarStack people={[{ name: "Ada Lovelace", src: "/ada.jpg" }]} />);
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toBeInTheDocument();
  });
});
