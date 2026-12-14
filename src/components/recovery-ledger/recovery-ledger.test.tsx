import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { RecoveryLedger, type LedgerEntry } from "./recovery-ledger";

const ENTRIES: LedgerEntry[] = [
  { id: "a", name: "Q3 forecast.xlsx", kind: "Spreadsheet", deletedBy: "Maya Chen", deletedAt: "2 days ago", daysLeft: 28 },
  { id: "b", name: "Brand refresh", kind: "Folder", deletedAt: "3 weeks ago", daysLeft: 2 },
  { id: "c", name: "Onboarding v1.fig", kind: "Design file", deletedAt: "Last month", daysLeft: 1 },
];

function Harness({
  onRestore = () => {},
  onPurge = () => {},
  onRestoreAll = () => {},
}: {
  onRestore?: (id: string) => void;
  onPurge?: (id: string) => void;
  onRestoreAll?: () => void;
}) {
  const [entries, setEntries] = useState(ENTRIES);
  const drop = (id: string) => setEntries((e) => e.filter((x) => x.id !== id));
  return (
    <RecoveryLedger
      entries={entries}
      onRestore={(id) => {
        onRestore(id);
        drop(id);
      }}
      onPurge={(id) => {
        onPurge(id);
        drop(id);
      }}
      onRestoreAll={() => {
        onRestoreAll();
        setEntries([]);
      }}
    />
  );
}

describe("RecoveryLedger", () => {
  it("shows meta and days left, urgent ones in the accent", () => {
    render(<Harness />);
    expect(screen.getByText("Spreadsheet · Deleted by Maya Chen · 2 days ago")).toBeInTheDocument();
    expect(screen.getByText("28 days left")).not.toHaveClass("text-su-accent");
    expect(screen.getByText("2 days left")).toHaveClass("text-su-accent");
    expect(screen.getByText("1 day left")).toBeInTheDocument();
  });

  it("restores, announces and moves focus to the next row", async () => {
    const onRestore = vi.fn();
    render(<Harness onRestore={onRestore} />);
    await userEvent.click(screen.getByRole("button", { name: "Restore Q3 forecast.xlsx" }));
    expect(onRestore).toHaveBeenCalledExactlyOnceWith("a");
    expect(screen.getByRole("status")).toHaveTextContent("Restored Q3 forecast.xlsx");
    await waitFor(() => expect(screen.getByRole("button", { name: "Restore Brand refresh" })).toHaveFocus());
  });

  it("needs two presses to delete for good; Escape cancels", async () => {
    const onPurge = vi.fn();
    render(<Harness onPurge={onPurge} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete Brand refresh for good" }));
    expect(onPurge).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Delete Brand refresh for good" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Delete Brand refresh for good" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirm: delete Brand refresh for good" }));
    expect(onPurge).toHaveBeenCalledExactlyOnceWith("b");
    expect(screen.getByRole("status")).toHaveTextContent("Deleted Brand refresh for good");
  });

  it("restores all", async () => {
    const onRestoreAll = vi.fn();
    render(<Harness onRestoreAll={onRestoreAll} />);
    await userEvent.click(screen.getByRole("button", { name: "Restore all" }));
    expect(onRestoreAll).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Restored 3 items");
  });

  it("shows an empty state and no Restore all for one item", () => {
    const { rerender } = render(<RecoveryLedger entries={[]} onRestore={() => {}} onRestoreAll={() => {}} />);
    expect(screen.getByText(/Nothing here/)).toBeInTheDocument();
    rerender(<RecoveryLedger entries={ENTRIES.slice(0, 1)} onRestore={() => {}} onRestoreAll={() => {}} />);
    expect(screen.queryByRole("button", { name: "Restore all" })).not.toBeInTheDocument();
  });
});
