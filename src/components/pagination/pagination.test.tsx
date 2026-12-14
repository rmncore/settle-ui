import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pagination, pageWindow } from "./pagination";

describe("pageWindow", () => {
  it("lists every page when they fit", () => {
    expect(pageWindow(5, 3, 1)).toEqual([1, 2, 3, 4, 5]);
  });
  it("always uses the same number of slots", () => {
    for (let p = 1; p <= 20; p++) expect(pageWindow(20, p, 1)).toHaveLength(7);
  });
  it("folds around the current page", () => {
    expect(pageWindow(20, 1, 1)).toEqual([1, 2, 3, 4, 5, null, 20]);
    expect(pageWindow(20, 10, 1)).toEqual([1, null, 9, 10, 11, null, 20]);
    expect(pageWindow(20, 20, 1)).toEqual([1, null, 16, 17, 18, 19, 20]);
  });
});

describe("Pagination", () => {
  it("moves with numbers and arrows; arrows disable at the ends", async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={12} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.click(screen.getByRole("button", { name: "Page 12" }));
    expect(onPageChange.mock.calls).toEqual([[2], [12]]);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });
});
