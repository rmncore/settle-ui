import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PaymentStatus } from "./payment-status";

const details = [
  { label: "Date", value: "Dec 13, 2026" },
  { label: "Reference", value: "NW-30871" },
];

describe("PaymentStatus", () => {
  it("processing: busy, announced, values pending", () => {
    render(<PaymentStatus status="processing" amount={184.5} details={details} payee="Northwind" />);
    const region = screen.getByRole("region", { name: "Processing payment" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Processing payment");
    expect(screen.getAllByText("Pending")).toHaveLength(2);
    expect(screen.queryByText("NW-30871")).not.toBeInTheDocument();
    expect(screen.getByText("$184.50")).toBeInTheDocument();
  });

  it("succeeded: receipt values appear and the region is renamed", () => {
    const { rerender } = render(<PaymentStatus status="processing" amount={184.5} details={details} />);
    rerender(<PaymentStatus status="succeeded" amount={184.5} details={details} actions={{ succeeded: <button>View receipt</button> }} />);
    expect(screen.getByRole("region", { name: "Payment complete" })).not.toHaveAttribute("aria-busy");
    expect(screen.getByText("NW-30871")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View receipt" })).toBeInTheDocument();
    expect(document.querySelector('[data-payment-mark="succeeded"]')).toBeInTheDocument();
  });

  it("failed: shows the reason and only the failure actions", () => {
    render(
      <PaymentStatus
        status="failed"
        amount={10}
        details={details}
        errorMessage="Your bank declined the payment."
        actions={{ succeeded: <button>View receipt</button>, failed: <button>Try again</button> }}
      />,
    );
    expect(screen.getByRole("region", { name: "Payment didn't go through" })).toBeInTheDocument();
    expect(screen.getByText("Your bank declined the payment.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "View receipt" })).not.toBeInTheDocument();
  });

  it("every state shares one footprint (all titles reserve space)", () => {
    render(<PaymentStatus status="processing" amount={1} />);
    const reserved = Array.from(document.querySelectorAll("[data-payment-reserve]")).map((s) => s.textContent);
    expect(reserved).toEqual(["Processing payment", "Payment complete", "Payment didn't go through"]);
  });
});
