import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PullToRefresh } from "./pull-to-refresh";

describe("PullToRefresh", () => {
  it("the keyboard Refresh button runs onRefresh and announces it", async () => {
    let finish: () => void = () => {};
    const onRefresh = () => new Promise<void>((r) => (finish = r));
    render(
      <PullToRefresh onRefresh={onRefresh} className="h-64">
        <p>Inbox</p>
      </PullToRefresh>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(screen.getByRole("status")).toHaveTextContent("Refreshing");
    expect(screen.getByRole("button", { name: "Refresh" })).toBeDisabled();
    finish();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(""));
  });
});
