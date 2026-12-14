import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { SplitShowcase, type SplitShowcaseRootProps } from "./split-showcase";

/** An IntersectionObserver the test drives by hand: nothing intersects until told to. */
const observers: ManualObserver[] = [];
class ManualObserver {
  targets: Element[] = [];
  options: IntersectionObserverInit | undefined;
  constructor(
    private callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.options = options;
    observers.push(this);
  }
  observe(target: Element) {
    this.targets.push(target);
  }
  unobserve() {}
  disconnect() {
    this.targets = [];
  }
  takeRecords() {
    return [];
  }
  cross(index: number) {
    const target = this.targets[index]!;
    this.callback(
      [{ isIntersecting: true, intersectionRatio: 0.1, target } as unknown as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

const original = globalThis.IntersectionObserver;
beforeEach(() => {
  observers.length = 0;
  globalThis.IntersectionObserver = ManualObserver as unknown as typeof IntersectionObserver;
});
afterEach(() => {
  globalThis.IntersectionObserver = original;
  mockMatchMedia((q) => q.includes("hover: hover"));
});

function Features(props: Partial<SplitShowcaseRootProps> & { withAlt?: boolean }) {
  const { withAlt, ...rest } = props;
  return (
    <SplitShowcase.Root aria-label="Features" {...rest}>
      <SplitShowcase.Item
        title="Offline maps"
        body="Download a region once and navigate without signal."
        media={<span>map-art</span>}
        alt={withAlt ? "A contour map" : undefined}
      />
      <SplitShowcase.Item
        title="Trail notes"
        body="Pin a note to any point on the route."
        media={<span>notes-art</span>}
        alt={withAlt ? "A pinned note" : undefined}
      />
      <SplitShowcase.Item
        title="Elevation"
        body="See every climb before you reach it."
        media={<span>elevation-art</span>}
        alt={withAlt ? "An elevation profile" : undefined}
      />
    </SplitShowcase.Root>
  );
}

const items = () => screen.getAllByRole("listitem");
const stage = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-split-stage]")!;
const layers = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>("[data-split-layer]"));

describe("SplitShowcase", () => {
  it("renders an ordered list of headed items at the chosen level", () => {
    render(<Features headingLevel={2} />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(items()).toHaveLength(3);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Offline maps",
      "Trail notes",
      "Elevation",
    ]);
  });

  it("starts on the first item and server-renders nothing subdued", () => {
    const { container } = render(<Features />);
    expect(items()[0]).toHaveAttribute("data-active");
    expect(layers(container).map((l) => l.dataset.state)).toEqual(["active", "inactive", "inactive"]);
    expect(items()[1]).toHaveAttribute("data-subdued");

    const html = renderToString(<Features />);
    expect(html).not.toContain('data-subdued=""');
  });

  it("activates the item crossing the middle line and reports it once", () => {
    const onActiveChange = vi.fn();
    const { container } = render(<Features onActiveChange={onActiveChange} />);
    const observer = observers.at(-1)!;
    expect(observer.options?.rootMargin).toMatch(/-49%/);
    expect(observer.targets).toHaveLength(3);

    act(() => observer.cross(2));
    expect(items()[2]).toHaveAttribute("data-active");
    expect(items()[0]).toHaveAttribute("data-subdued");
    expect(layers(container).map((l) => l.dataset.state)).toEqual(["inactive", "inactive", "active"]);
    expect(onActiveChange).toHaveBeenCalledExactlyOnceWith(2);

    act(() => observer.cross(2));
    expect(onActiveChange).toHaveBeenCalledTimes(1);

    act(() => observer.cross(1));
    expect(onActiveChange).toHaveBeenLastCalledWith(1);
    expect(container.querySelectorAll('[data-split-layer][data-state="active"]')).toHaveLength(1);
  });

  it("activates an item when focus moves inside it", () => {
    render(
      <SplitShowcase.Root>
        <SplitShowcase.Item title="One" body="First." media={null} />
        <SplitShowcase.Item title="Two" body={<a href="#two">Read more</a>} media={null} />
      </SplitShowcase.Root>,
    );
    fireEvent.focus(screen.getByRole("link", { name: "Read more" }));
    expect(items()[1]).toHaveAttribute("data-active");
  });

  it("hides decorative media and exposes only the active layer when alt is given", () => {
    const { container, unmount } = render(<Features />);
    expect(stage(container)).toHaveAttribute("aria-hidden", "true");
    unmount();

    const labelled = render(<Features withAlt />);
    const s = stage(labelled.container);
    expect(s).not.toHaveAttribute("aria-hidden");
    expect(within(s).getAllByRole("img")).toHaveLength(1);
    expect(within(s).getByRole("img", { name: "A contour map" })).toBeInTheDocument();
    act(() => observers.at(-1)!.cross(1));
    expect(within(s).getByRole("img", { name: "A pinned note" })).toBeInTheDocument();
    expect(within(s).getAllByRole("img")).toHaveLength(1);
  });

  it("uses no scale or blur under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = render(<Features />);
    for (const layer of layers(container)) {
      expect(layer.style.transform === "" || layer.style.transform === "none").toBe(true);
      expect(layer.style.filter).not.toMatch(/blur\([1-9]/);
    }
  });

  it("subdues inactive items and spreads props on the root", () => {
    render(<Features className="custom" data-testid="root" />);
    expect(screen.getByTestId("root")).toHaveClass("custom");
    expect(items().filter((li) => li.hasAttribute("data-subdued"))).toHaveLength(2);
  });
});
