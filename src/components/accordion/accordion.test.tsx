import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Accordion, type AccordionRootProps } from "./accordion";

const QUESTIONS = [
  ["shipping", "How long does shipping take?", "Two to four working days."],
  ["returns", "Can I return it?", "Within 30 days, free."],
  ["warranty", "Is there a warranty?", "Two years, parts and labour."],
] as const;

function Faq(props: Partial<AccordionRootProps> & { disableLast?: boolean }) {
  const { disableLast, ...rest } = props;
  return (
    <Accordion.Root {...rest}>
      {QUESTIONS.map(([value, q, a]) => (
        <Accordion.Item key={value} value={value} disabled={disableLast && value === "warranty"}>
          <Accordion.Trigger>{q}</Accordion.Trigger>
          <Accordion.Content>{a}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

const trigger = (name: string) => screen.getByRole("button", { name });

describe("Accordion", () => {
  it("renders triggers inside headings, collapsed, with no content in the DOM", () => {
    render(<Faq />);
    const button = trigger("How long does shipping take?");
    expect(button.closest("h3")).not.toBeNull();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("opens a labelled region wired to its trigger", async () => {
    render(<Faq />);
    const button = trigger("Can I return it?");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    const region = screen.getByRole("region", { name: "Can I return it?" });
    expect(button).toHaveAttribute("aria-controls", region.id);
    expect(region).toHaveTextContent("Within 30 days");
  });

  it("single mode: opening one closes the other and reports the change", async () => {
    const onValueChange = vi.fn();
    render(<Faq onValueChange={onValueChange} />);
    await userEvent.click(trigger("How long does shipping take?"));
    await userEvent.click(trigger("Can I return it?"));
    expect(trigger("How long does shipping take?")).toHaveAttribute("aria-expanded", "false");
    expect(onValueChange.mock.calls).toEqual([[["shipping"]], [["returns"]]]);
  });

  it("multiple mode keeps several open; clicking again closes", async () => {
    render(<Faq multiple />);
    await userEvent.click(trigger("How long does shipping take?"));
    await userEvent.click(trigger("Can I return it?"));
    expect(trigger("How long does shipping take?")).toHaveAttribute("aria-expanded", "true");
    expect(trigger("Can I return it?")).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(trigger("Can I return it?"));
    expect(trigger("Can I return it?")).toHaveAttribute("aria-expanded", "false");
  });

  it("Up/Down move between triggers, wrap and skip disabled; Home/End jump", async () => {
    render(<Faq disableLast />);
    const user = userEvent.setup();
    await user.tab();
    expect(trigger("How long does shipping take?")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(trigger("Can I return it?")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(trigger("How long does shipping take?")).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(trigger("Can I return it?")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(trigger("How long does shipping take?")).toHaveFocus();
    await user.keyboard("{End}");
    expect(trigger("Can I return it?")).toHaveFocus();
  });

  it("Enter toggles the focused item", async () => {
    render(<Faq />);
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(trigger("How long does shipping take?")).toHaveAttribute("aria-expanded", "true");
  });

  it("controlled: stays as given", async () => {
    render(<Faq value={["shipping"]} onValueChange={() => {}} />);
    await userEvent.click(trigger("Can I return it?"));
    expect(trigger("How long does shipping take?")).toHaveAttribute("aria-expanded", "true");
    expect(trigger("Can I return it?")).toHaveAttribute("aria-expanded", "false");
  });
});
