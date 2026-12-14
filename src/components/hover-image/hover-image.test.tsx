import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { HoverImage, type HoverImageProps } from "./hover-image";

const projects = [
  { id: "harbour", title: "Harbour House" },
  { id: "salt", title: "Salt Atlas" },
  { id: "north", title: "North Field" },
];

type Project = (typeof projects)[number];

function List(props: Partial<HoverImageProps<Project>>) {
  return (
    <HoverImage
      aria-label="Selected work"
      items={projects}
      getKey={(p) => p.id}
      renderRow={(p) => <span>{p.title}</span>}
      renderMedia={(p) => <span data-testid={`media-${p.id}`} />}
      {...props}
    />
  );
}

const surface = (c: HTMLElement) => c.querySelector("[data-hover-image-surface]");
const media = (c: HTMLElement) =>
  Array.from(c.querySelectorAll("[data-hover-image-media]")).map((n) => n.getAttribute("data-hover-image-media"));
const row = (name: string) => screen.getByRole("button", { name });
const enter = (el: Element, pointerType = "mouse") =>
  fireEvent.pointerEnter(el, { pointerType, clientX: 40, clientY: 20 });

afterEach(() => {
  mockMatchMedia((q) => q.includes("hover: hover"));
});

describe("HoverImage", () => {
  it("renders links when getHref returns a URL, buttons otherwise, and calls onSelect", async () => {
    const onSelect = vi.fn();
    const { unmount } = render(<List getHref={(p) => `/work/${p.id}`} />);
    expect(screen.getByRole("link", { name: "Salt Atlas" })).toHaveAttribute("href", "/work/salt");
    unmount();
    render(<List onSelect={onSelect} />);
    await userEvent.click(row("North Field"));
    expect(onSelect).toHaveBeenCalledWith(projects[2]);
  });

  it("shows a decorative frame with the hovered row's media", () => {
    const { container } = render(<List />);
    expect(surface(container)).toBeNull();
    enter(row("Harbour House"));
    expect(surface(container)).not.toBeNull();
    expect(media(container)).toEqual(["harbour"]);
    expect(container.querySelector("[data-hover-image-frame]")).toHaveAttribute("aria-hidden", "true");
    expect(row("Harbour House")).toHaveAttribute("data-state", "active");
    expect(row("Salt Atlas")).toHaveAttribute("data-state", "inactive");
  });

  it("swaps media inside the same frame when moving to another row", async () => {
    const { container } = render(<List />);
    enter(row("Harbour House"));
    enter(row("Salt Atlas"));
    expect(container.querySelectorAll("[data-hover-image-surface]")).toHaveLength(1);
    expect(media(container)).toContain("salt");
    await waitFor(() => expect(media(container)).toEqual(["salt"]));
  });

  it("hides the frame when the pointer leaves the list", async () => {
    const { container } = render(<List />);
    enter(row("Harbour House"));
    fireEvent.pointerLeave(container.firstElementChild!, { pointerType: "mouse" });
    await waitFor(() => expect(surface(container)).toBeNull());
    expect(row("Harbour House")).toHaveAttribute("data-state", "idle");
  });

  it("ignores touch pointers and devices that cannot hover", () => {
    const { container, unmount } = render(<List />);
    enter(row("Harbour House"), "touch");
    expect(surface(container)).toBeNull();
    unmount();
    mockMatchMedia(() => false);
    const second = render(<List />);
    enter(row("Harbour House"));
    expect(surface(second.container)).toBeNull();
  });

  it("shows the focused row's image for keyboard focus and hides it when focus leaves", async () => {
    const { container } = render(
      <>
        <List />
        <button type="button">After</button>
      </>,
    );
    const user = userEvent.setup();
    await user.tab();
    expect(media(container)).toEqual(["harbour"]);
    await user.tab();
    expect(media(container)).toContain("salt");
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    await waitFor(() => expect(surface(container)).toBeNull());
  });

  it("does not re-render React while the pointer moves within a row", () => {
    const onRender = vi.fn();
    const { container } = render(
      <Profiler id="hover-image" onRender={onRender}>
        <List />
      </Profiler>,
    );
    enter(row("Harbour House"));
    const baseline = onRender.mock.calls.length;
    const root = container.firstElementChild!;
    for (let x = 0; x < 300; x += 15) fireEvent.pointerMove(root, { pointerType: "mouse", clientX: x, clientY: 20 });
    expect(onRender.mock.calls.length).toBe(baseline);
  });

  it("reduced motion: still reveals the image, without following", () => {
    mockMatchMedia((q) => q.includes("hover: hover") || q.includes("reduce"));
    const { container } = render(<List />);
    expect(container.querySelector("[data-hover-image-frame]")).toHaveAttribute("data-follow", "false");
    enter(row("Salt Atlas"));
    expect(media(container)).toEqual(["salt"]);
  });
});
