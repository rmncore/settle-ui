import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { ArtGallery, type ArtGalleryProps } from "./art-gallery";

const works = [
  { id: "tide", title: "Tide Study No. 4", artist: "Ines Calder" },
  { id: "orchard", title: "Orchard in March", artist: "Tomas Ferreira" },
  { id: "kiln", title: "Kiln Light", artist: "Mara Oduya" },
];

type Work = (typeof works)[number];

function Gallery(props: Partial<ArtGalleryProps<Work>>) {
  return (
    <ArtGallery
      aria-label="Spring exhibition"
      items={works}
      getKey={(w) => w.id}
      getLabel={(w) => `${w.title}, ${w.artist}`}
      renderArtwork={(w) => <span data-testid={`art-${w.id}`} />}
      renderCaption={(w, view) => (view === "lightbox" ? <h2>{w.title}</h2> : <p>{w.title}</p>)}
      {...props}
    />
  );
}

const thumb = (name: RegExp) => screen.getByRole("button", { name });
const dialog = () => screen.getByRole("dialog");
const queryDialog = () => screen.queryByRole("dialog");

afterEach(() => {
  mockMatchMedia((q) => q.includes("hover: hover"));
});

describe("ArtGallery", () => {
  it("renders each artwork as a dialog-opening button in a list", () => {
    render(<Gallery />);
    const list = screen.getByRole("list", { name: "Spring exhibition" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(thumb(/Orchard in March/)).toHaveAttribute("aria-haspopup", "dialog");
    expect(queryDialog()).toBeNull();
  });

  it("opens a named modal dialog, moves focus into it and makes the page inert", async () => {
    const { container } = render(<Gallery />);
    await userEvent.click(thumb(/Orchard in March/));
    expect(dialog()).toHaveAttribute("aria-modal", "true");
    expect(dialog()).toHaveAccessibleName("Orchard in March, Tomas Ferreira");
    expect(within(dialog()).getByRole("button", { name: "Close" })).toHaveFocus();
    expect(container).toHaveAttribute("inert");
    expect(within(dialog()).getByRole("heading")).toHaveTextContent("Orchard in March");
  });

  it("Escape closes, removes inert and returns focus to the thumbnail", async () => {
    const onOpenIndexChange = vi.fn();
    const { container } = render(<Gallery onOpenIndexChange={onOpenIndexChange} />);
    await userEvent.click(thumb(/Kiln Light/));
    await userEvent.keyboard("{Escape}");
    expect(onOpenIndexChange.mock.calls.map((c) => c[0])).toEqual([2, null]);
    expect(queryDialog()).toBeNull();
    expect(container).not.toHaveAttribute("inert");
    expect(thumb(/Kiln Light/)).toHaveFocus();
  });

  it("arrow keys move between artworks, clamp at the ends and announce the position", async () => {
    const onOpenIndexChange = vi.fn();
    render(<Gallery onOpenIndexChange={onOpenIndexChange} />);
    await userEvent.click(thumb(/Tide Study/));
    await userEvent.keyboard("{ArrowLeft}");
    expect(onOpenIndexChange.mock.calls.map((c) => c[0])).toEqual([0]);
    expect(within(dialog()).getByRole("button", { name: "Previous" })).toBeDisabled();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(onOpenIndexChange.mock.calls.map((c) => c[0])).toEqual([0, 1, 2]);
    expect(dialog()).toHaveAccessibleName("Kiln Light, Mara Oduya");
    expect(screen.getByRole("status")).toHaveTextContent("Kiln Light, Mara Oduya — 3 of 3");
    expect(within(dialog()).getByRole("button", { name: "Next" })).toBeDisabled();
    await waitFor(() => expect(within(dialog()).getByRole("heading")).toHaveTextContent("Kiln Light"));
    // Closing after navigating returns focus to the artwork being shown.
    await userEvent.keyboard("{Escape}");
    expect(thumb(/Kiln Light/)).toHaveFocus();
  });

  it("traps Tab and Shift+Tab inside the dialog", async () => {
    render(
      <>
        <Gallery />
        <button type="button">Outside</button>
      </>,
    );
    await userEvent.click(thumb(/Orchard in March/));
    const close = within(dialog()).getByRole("button", { name: "Close" });
    const next = within(dialog()).getByRole("button", { name: "Next" });
    await userEvent.tab({ shift: true });
    expect(next).toHaveFocus();
    await userEvent.tab();
    expect(close).toHaveFocus();
    await userEvent.tab();
    expect(within(dialog()).getByRole("button", { name: "Previous" })).toHaveFocus();
  });

  it("supports a controlled open index", async () => {
    function Controlled() {
      const [open, setOpen] = useState<number | null>(1);
      return (
        <>
          <Gallery openIndex={open} onOpenIndexChange={setOpen} />
          <span data-testid="value">{String(open)}</span>
        </>
      );
    }
    render(<Controlled />);
    expect(dialog()).toHaveAccessibleName("Orchard in March, Tomas Ferreira");
    await userEvent.click(within(dialog()).getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("value")).toHaveTextContent("null");
    expect(queryDialog()).toBeNull();
  });

  it("hides the open artwork's thumbnail for the morph, but not under reduced motion", async () => {
    const { container, unmount } = render(<Gallery />);
    await userEvent.click(thumb(/Kiln Light/));
    expect(container.querySelector('[data-art-thumb="kiln"] [data-art-thumb-art]')).toBeNull();
    unmount();
    mockMatchMedia((q) => q.includes("reduce"));
    const reduced = render(<Gallery />);
    await userEvent.click(thumb(/Kiln Light/));
    expect(dialog()).toBeInTheDocument();
    expect(reduced.container.querySelector('[data-art-thumb="kiln"] [data-art-thumb-art]')).not.toBeNull();
  });
});
