import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Chat, type ChatMessage } from "./chat";

const MESSAGES: ChatMessage[] = [
  { id: "1", role: "user", content: "When does my lease end?", time: "09:41" },
  { id: "2", role: "assistant", content: "On 31 March 2028, with two months' notice." },
];

describe("Chat", () => {
  it("renders a log with user and assistant messages", () => {
    render(<Chat messages={MESSAGES} />);
    const log = screen.getByRole("log", { name: "Conversation messages" });
    expect(log).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("article", { name: "You" })).toHaveTextContent("When does my lease end?");
    expect(screen.getByRole("article", { name: "Assistant" })).toHaveTextContent("31 March 2028");
    expect(screen.getByText("09:41")).toBeInTheDocument();
  });

  it("shows a typing bubble with screen-reader text and removes it", async () => {
    const { rerender } = render(<Chat messages={MESSAGES} typing />);
    expect(screen.getByText("Assistant is typing")).toBeInTheDocument();
    rerender(<Chat messages={MESSAGES} />);
    await waitFor(() => expect(screen.queryByText("Assistant is typing")).not.toBeInTheDocument());
  });

  it("shows the empty state", () => {
    render(<Chat messages={[]} emptyState="Ask about your documents." />);
    expect(screen.getByText("Ask about your documents.")).toBeInTheDocument();
  });

  it("renders the composer slot", () => {
    render(<Chat messages={MESSAGES} composer={<input aria-label="Message" />} />);
    expect(screen.getByRole("textbox", { name: "Message" })).toBeInTheDocument();
  });
});
