import { act, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { Skeleton } from "./skeleton";

function Card({ loading }: { loading: boolean }) {
  return (
    <Skeleton.Reveal
      loading={loading}
      loadingLabel="Loading order"
      data-testid="region"
      fallback={<Skeleton.Block className="h-4 w-32" />}
    >
      <p>Order #4821 · Shipped</p>
    </Skeleton.Reveal>
  );
}

describe("Skeleton", () => {
  it("blocks are decorative and sweep while motion is allowed", () => {
    const { container } = render(<Skeleton.Block className="h-4" />);
    const block = container.querySelector("[data-skeleton-block]")!;
    expect(block).toHaveAttribute("aria-hidden", "true");
    expect(block.querySelector("[data-skeleton-sweep]")).not.toBeNull();
  });

  it("no sweep under reduced motion", () => {
    act(() => mockMatchMedia((q) => q.includes("reduce")));
    const { container } = render(<Skeleton.Block className="h-4" />);
    expect(container.querySelector("[data-skeleton-sweep]")).toBeNull();
    act(() => mockMatchMedia((q) => q.includes("hover: hover")));
  });

  it("while loading: busy, announced, content absent", () => {
    render(<Card loading />);
    expect(screen.getByTestId("region")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Loading order");
    expect(screen.queryByText(/Order #4821/)).toBeNull();
  });

  it("hands off to content: not busy, content present, placeholder leaves", async () => {
    const { rerender, container } = render(<Card loading />);
    rerender(<Card loading={false} />);
    expect(screen.getByTestId("region")).toHaveAttribute("aria-busy", "false");
    expect(screen.getByText(/Order #4821/)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("");
    await waitFor(() => expect(container.querySelector("[data-skeleton-fallback]")).toBeNull());
  });

  it("renders content directly when not loading on first render", () => {
    const { container } = render(<Card loading={false} />);
    expect(container.querySelector("[data-skeleton-fallback]")).toBeNull();
    expect(screen.getByText(/Order #4821/)).toBeInTheDocument();
  });
});
