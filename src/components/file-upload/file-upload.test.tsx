import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FileUpload, type UploadItem } from "./file-upload";

const ITEMS: UploadItem[] = [
  { id: "1", name: "keynote.pdf", size: 2_400_000, progress: 1, status: "done" },
  { id: "2", name: "hero.png", size: 830_000, progress: 0.42, status: "uploading" },
  { id: "3", name: "notes.txt", size: 900, progress: 0.1, status: "error", error: "Connection lost" },
];

describe("FileUpload", () => {
  it("chooses files through a labelled native input", async () => {
    const onFilesAdded = vi.fn();
    const { container } = render(<FileUpload items={[]} onFilesAdded={onFilesAdded} title="Add attachments" />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    expect(screen.getByLabelText(/Add attachments/)).toBe(input);
    const file = new File(["x"], "a.txt", { type: "text/plain" });
    await userEvent.upload(input, file);
    expect(onFilesAdded).toHaveBeenCalledWith([file]);
  });

  it("accepts dropped files and highlights while dragging over", () => {
    const onFilesAdded = vi.fn();
    const { container } = render(<FileUpload items={[]} onFilesAdded={onFilesAdded} multiple={false} />);
    const zone = container.querySelector("label")!;
    fireEvent.dragEnter(zone);
    expect(zone).toHaveAttribute("data-over");
    const a = new File(["a"], "a.png");
    const b = new File(["b"], "b.png");
    fireEvent.drop(zone, { dataTransfer: { files: [a, b] } });
    expect(onFilesAdded).toHaveBeenCalledWith([a]);
    expect(zone).not.toHaveAttribute("data-over");
  });

  it("shows status per row, progress for uploads, and a summary", () => {
    render(<FileUpload items={ITEMS} onFilesAdded={() => {}} />);
    expect(screen.getByText("42% · 810.5 KB")).toBeInTheDocument();
    expect(screen.getByText("Connection lost")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Uploading hero.png" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 of 3 uploaded");
  });

  it("retry and remove call back with the id", async () => {
    const onRetry = vi.fn();
    const onRemove = vi.fn();
    render(<FileUpload items={ITEMS} onFilesAdded={() => {}} onRetry={onRetry} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("button", { name: "Retry notes.txt" }));
    await userEvent.click(screen.getByRole("button", { name: "Remove hero.png" }));
    expect(onRetry).toHaveBeenCalledWith("3");
    expect(onRemove).toHaveBeenCalledWith("2");
  });
});
