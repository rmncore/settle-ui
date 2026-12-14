import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NotificationBell } from "./notification-bell";

describe("NotificationBell", () => {
  it("names the unread count and opens a panel; Escape closes and refocuses", async () => {
    const onOpen = vi.fn();
    render(
      <NotificationBell count={3} onOpen={onOpen}>
        <p>Maya commented on Q3 plan</p>
      </NotificationBell>,
    );
    const bell = screen.getByRole("button", { name: "Notifications, 3 unread" });
    await userEvent.click(bell);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("region", { name: "Notifications" })).toHaveTextContent("Maya");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("region")).toBeNull());
    expect(bell).toHaveFocus();
  });

  it("no count: plain name, no badge", () => {
    const { container } = render(<NotificationBell count={0}>Empty</NotificationBell>);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    expect(container.querySelector("[data-bell-count]")).toBeNull();
  });
});
