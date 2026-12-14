import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MorphingIcon } from "./morphing-icon";

const ICONS = { copy: <svg data-name="copy" />, check: <svg data-name="check" /> };

describe("MorphingIcon", () => {
  it("is decorative and shows the current icon", () => {
    const { container } = render(<MorphingIcon current="copy" icons={ICONS} />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector('[data-name="copy"]')).not.toBeNull();
  });

  it("brings in the new icon when `current` changes", () => {
    const { container, rerender } = render(<MorphingIcon current="copy" icons={ICONS} />);
    rerender(<MorphingIcon current="check" icons={ICONS} />);
    expect(container.querySelector('[data-morphing-icon="check"]')).not.toBeNull();
  });
});
