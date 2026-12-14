import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SwipeStack } from "./swipe-stack";

const items = [
  { id: "lamp", name: "Fjord Lamp" },
  { id: "chair", name: "Alder Chair" },
  { id: "rug", name: "Linen Rug" },
  { id: "vase", name: "Clay Vase" },
];

function Stack(props: Partial<Parameters<typeof SwipeStack<(typeof items)[number]>>[0]>) {
  return (
    <SwipeStack
      aria-label="Saved products"
      items={items}
      getKey={(i) => i.id}
      getLabel={(i) => i.name}
      renderCard={(i) => <h3>{i.name}</h3>}
      {...props}
    />
  );
}

const group = () => screen.getByRole("group", { name: "Saved products" });
const topHeading = () => within(group()).getByRole("heading");

describe("SwipeStack", () => {
  it("names the stack and exposes only the top card", () => {
    render(<Stack />);
    expect(group()).toHaveAttribute("aria-roledescription", "card stack");
    expect(within(group()).getAllByRole("heading")).toHaveLength(1);
    expect(topHeading()).toHaveTextContent("Fjord Lamp");
  });

  it("Keep and Pass call onSwipe and advance", async () => {
    const onSwipe = vi.fn();
    render(<Stack onSwipe={onSwipe} />);
    await userEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(onSwipe).toHaveBeenLastCalledWith(items[0], "right");
    await userEvent.click(screen.getByRole("button", { name: "Pass" }));
    expect(onSwipe).toHaveBeenLastCalledWith(items[1], "left");
    await waitFor(() => expect(topHeading()).toHaveTextContent("Linen Rug"));
  });

  it("undo restores the last card", async () => {
    const onUndo = vi.fn();
    render(<Stack onUndo={onUndo} />);
    const undo = screen.getByRole("button", { name: "Undo" });
    expect(undo).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Keep" }));
    await userEvent.click(undo);
    expect(onUndo).toHaveBeenCalledWith(items[0]);
    await waitFor(() => expect(topHeading()).toHaveTextContent("Fjord Lamp"));
  });

  it("supports arrow keys and z on the focused stack", async () => {
    const onSwipe = vi.fn();
    const onIndexChange = vi.fn();
    render(<Stack onSwipe={onSwipe} onIndexChange={onIndexChange} />);
    group().focus();
    await userEvent.keyboard("{ArrowRight}{ArrowLeft}z");
    expect(onSwipe.mock.calls.map((c) => c[1])).toEqual(["right", "left"]);
    expect(onIndexChange.mock.calls.map((c) => c[0])).toEqual([1, 2, 1]);
  });

  it("announces the action and the count left", async () => {
    render(<Stack />);
    await userEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(screen.getByRole("status")).toHaveTextContent("Keep: Fjord Lamp. 3 left.");
  });

  it("shows the empty state after the last card and can still undo", async () => {
    render(<Stack defaultIndex={3} labels={{ empty: "All sorted." }} />);
    await userEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(await screen.findByText("All sorted.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(topHeading()).toHaveTextContent("Clay Vase"));
  });
});
