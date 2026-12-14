import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../vitest.setup";
import { ReadingReveal, splitWords } from "./reading-reveal";

const TEXT = "Built for the long afternoon. A screen you can read in the sun.";

describe("splitWords", () => {
  it("keeps trailing whitespace so the joined words equal the input", () => {
    const words = splitWords(TEXT);
    expect(words).toHaveLength(13);
    expect(words.join("")).toBe(TEXT);
  });
});

describe("ReadingReveal", () => {
  it("exposes the full text once and hides the word spans", () => {
    const { container } = render(<ReadingReveal>{TEXT}</ReadingReveal>);
    expect(container.querySelector(".sr-only")).toHaveTextContent(TEXT);
    const visual = container.querySelector("[aria-hidden]")!;
    expect(visual.querySelectorAll("[data-reveal-word]")).toHaveLength(13);
  });

  it("renders the chosen element", () => {
    const { container } = render(<ReadingReveal as="h2">{TEXT}</ReadingReveal>);
    expect(container.firstElementChild?.tagName).toBe("H2");
  });

  it("server-renders at full opacity", () => {
    const html = renderToString(<ReadingReveal>{TEXT}</ReadingReveal>);
    expect(html).not.toMatch(/opacity:\s*0\./);
  });

  it("keeps every word fully opaque under reduced motion", () => {
    mockMatchMedia((q) => q.includes("prefers-reduced-motion: reduce"));
    const { container } = render(<ReadingReveal>{TEXT}</ReadingReveal>);
    const words = Array.from(container.querySelectorAll<HTMLElement>("[data-reveal-word]"));
    expect(words.every((w) => w.style.opacity === "1")).toBe(true);
    mockMatchMedia((q) => q.includes("hover: hover"));
  });
});
