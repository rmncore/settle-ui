import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./alert";

describe("Alert", () => {
  it("info and success are polite statuses; warning and error are alerts", () => {
    const { rerender } = render(<Alert title="Backup complete" tone="success" />);
    expect(screen.getByRole("status")).toHaveTextContent("Backup complete");
    rerender(<Alert title="Card declined" tone="error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Card declined");
  });

  it("dismisses: leaves, then calls onDismiss", async () => {
    const onDismiss = vi.fn();
    render(
      <Alert title="Update available" onDismiss={onDismiss}>
        Version 4.2 is ready to install.
      </Alert>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("has no dismiss button without onDismiss", () => {
    render(<Alert title="Heads up" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
