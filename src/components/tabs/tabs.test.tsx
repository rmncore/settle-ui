import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tabs, type TabsRootProps } from "./tabs";

function Example(props: Partial<TabsRootProps> & { disableMiddle?: boolean }) {
  const { disableMiddle, ...rest } = props;
  return (
    <Tabs.Root defaultValue="overview" {...rest}>
      <Tabs.List aria-label="Product">
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="specs" disabled={disableMiddle}>
          Specs
        </Tabs.Trigger>
        <Tabs.Trigger value="reviews">Reviews</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="overview">Overview body</Tabs.Panel>
      <Tabs.Panel value="specs">Specs body</Tabs.Panel>
      <Tabs.Panel value="reviews">Reviews body</Tabs.Panel>
    </Tabs.Root>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });

describe("Tabs", () => {
  it("wires tabs and panels with ARIA and shows only the active panel", () => {
    render(<Example />);
    expect(screen.getByRole("tablist", { name: "Product" })).toBeInTheDocument();
    expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel", { name: "Overview" });
    expect(panel).toHaveTextContent("Overview body");
    expect(tab("Overview")).toHaveAttribute("aria-controls", panel.id);
    expect(screen.queryByText("Specs body")).not.toBeVisible();
  });

  it("has one tab stop: the active tab", () => {
    render(<Example defaultValue="specs" />);
    expect(tab("Specs").tabIndex).toBe(0);
    expect(tab("Overview").tabIndex).toBe(-1);
  });

  it("clicking a tab shows its panel and reports the change", async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await userEvent.click(tab("Reviews"));
    expect(screen.getByText("Reviews body")).toBeVisible();
    expect(screen.getByText("Overview body")).not.toBeVisible();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("reviews");
  });

  it("arrows move and activate, wrap, skip disabled; Home/End jump", async () => {
    render(<Example disableMiddle />);
    const user = userEvent.setup();
    await user.tab();
    expect(tab("Overview")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(tab("Reviews")).toHaveFocus();
    expect(tab("Reviews")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    expect(tab("Overview")).toHaveFocus();
    await user.keyboard("{End}");
    expect(tab("Reviews")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
  });

  it("Tab from the list moves into the active panel", async () => {
    render(<Example />);
    const user = userEvent.setup();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("tabpanel")).toHaveFocus();
  });

  it("keeps exactly one indicator through rapid changes", async () => {
    const { container } = render(<Example />);
    const user = userEvent.setup();
    for (const name of ["Specs", "Reviews", "Overview", "Reviews"]) await user.click(tab(name));
    const indicators = container.querySelectorAll("[data-tabs-indicator]");
    expect(indicators).toHaveLength(1);
    expect(tab("Reviews").contains(indicators[0]!)).toBe(true);
  });

  it("controlled: does not switch without a new value", async () => {
    render(<Example value="overview" onValueChange={() => {}} />);
    await userEvent.click(tab("Specs"));
    expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
  });
});
