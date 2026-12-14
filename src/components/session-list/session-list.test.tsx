import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SessionList, type Session } from "./session-list";

const SESSIONS: Session[] = [
  { id: "a", device: "laptop", name: "Arc on macOS", location: "Ahmedabad, India", lastActive: "Active now", current: true },
  { id: "b", device: "desktop", name: "Chrome on Windows 11", location: "Mumbai, India", address: "192.0.2.148", lastActive: "Active now" },
  { id: "c", device: "phone", name: "Safari on iPhone", location: "Pune, India", lastActive: "2 hours ago" },
  { id: "d", device: "laptop", name: "Firefox on Linux", location: "Berlin, Germany", lastActive: "Yesterday", newLocation: true },
];

function Harness({ onSignOut = () => {}, onSignOutOthers = () => {} }: { onSignOut?: (id: string) => void; onSignOutOthers?: () => void }) {
  const [sessions, setSessions] = useState(SESSIONS);
  return (
    <SessionList
      sessions={sessions}
      onSignOut={(id) => {
        onSignOut(id);
        setSessions((s) => s.filter((x) => x.id !== id));
      }}
      onSignOutOthers={() => {
        onSignOutOthers();
        setSessions((s) => s.filter((x) => x.current));
      }}
    />
  );
}

describe("SessionList", () => {
  it("marks the current device and gives it no sign-out button", () => {
    render(<Harness />);
    expect(screen.getByText("This device")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign out Arc on macOS" })).not.toBeInTheDocument();
    expect(screen.getByText("New location")).toBeInTheDocument();
  });

  it("names sign-out buttons after the session and calls onSignOut once", async () => {
    const onSignOut = vi.fn();
    render(<Harness onSignOut={onSignOut} />);
    await userEvent.click(screen.getByRole("button", { name: "Sign out Chrome on Windows 11" }));
    expect(onSignOut).toHaveBeenCalledExactlyOnceWith("b");
  });

  it("moves focus to the next session's button after removal", async () => {
    render(<Harness />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Sign out Chrome on Windows 11" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Sign out Safari on iPhone" })).toHaveFocus());
  });

  it("announces the signed-out session", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Sign out Firefox on Linux" }));
    expect(screen.getByRole("status")).toHaveTextContent("Signed out Firefox on Linux");
  });

  it("signs out all others and then hides that action", async () => {
    const onSignOutOthers = vi.fn();
    render(<Harness onSignOutOthers={onSignOutOthers} />);
    await userEvent.click(screen.getByRole("button", { name: "Sign out all others" }));
    expect(onSignOutOthers).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Sign out all others" })).not.toBeInTheDocument();
    expect(screen.getByText("No other devices are signed in.")).toBeInTheDocument();
  });
});
