import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Faq, filterFaq, type FaqItem } from "./faq";

const items: FaqItem[] = [
  { id: "trial", category: "Billing", question: "How does the free trial work?", answer: "Fourteen days, no card." },
  { id: "export", category: "Account", question: "Can I export my data?", answer: "Any time from Settings." },
  { id: "sso", category: "Security", question: "Do you support single sign-on?", answer: "On Business.", keywords: ["saml"] },
];

describe("filterFaq", () => {
  it("matches every word across question, answer and keywords, ignoring case and accents", () => {
    expect(filterFaq(items, null, "").map((i) => i.id)).toEqual(["trial", "export", "sso"]);
    expect(filterFaq(items, null, "SAML").map((i) => i.id)).toEqual(["sso"]);
    expect(filterFaq(items, null, "settings export").map((i) => i.id)).toEqual(["export"]);
    expect(filterFaq(items, null, "trïal").map((i) => i.id)).toEqual(["trial"]);
    expect(filterFaq(items, "Billing", "export")).toEqual([]);
  });
});

describe("Faq", () => {
  it("renders accordion questions that open", async () => {
    const user = userEvent.setup();
    render(<Faq title="Questions" items={items} />);
    expect(screen.getByRole("region", { name: "Questions" })).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: "How does the free trial work?" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Fourteen days, no card.")).toBeInTheDocument();
  });

  it("search filters, marks matches and announces the count", async () => {
    const user = userEvent.setup();
    render(<Faq items={items} />);
    await user.type(screen.getByRole("searchbox", { name: "Search questions" }), "export");
    expect(await screen.findByRole("status")).toHaveTextContent("1 question");
    await waitFor(() => expect(screen.queryByRole("button", { name: /free trial/ })).not.toBeInTheDocument());
    expect(document.querySelector("mark")).toHaveTextContent("export");
  });

  it("category filter narrows the list", async () => {
    const user = userEvent.setup();
    render(<Faq items={items} categories={["Billing", "Account", "Security"]} />);
    await user.click(screen.getByRole("radio", { name: "Security" }));
    expect(screen.getByRole("button", { name: "Do you support single sign-on?" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("button", { name: /export/ })).not.toBeInTheDocument());
  });

  it("shows the empty state when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Faq items={items} emptyState="Write to us" />);
    await user.type(screen.getByRole("searchbox"), "refund");
    expect(await screen.findByText("No questions match “refund”")).toBeInTheDocument();
    expect(screen.getByText("Write to us")).toBeInTheDocument();
  });
});
