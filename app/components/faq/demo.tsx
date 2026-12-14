"use client";

import { Faq, type FaqItem } from "@/components/faq";

const ITEMS: FaqItem[] = [
  {
    id: "trial",
    category: "Billing",
    question: "How does the free trial work?",
    answer: "You get every Team feature for 14 days. We don't ask for a card up front, and nothing is charged unless you pick a plan.",
  },
  {
    id: "switch",
    category: "Billing",
    question: "Can I switch between monthly and yearly billing?",
    answer: "Yes. Switching to yearly takes effect straight away and we credit what's left of your month. Switching to monthly starts at your next renewal.",
  },
  {
    id: "invoices",
    category: "Billing",
    question: "Where do I find my invoices?",
    answer: "Open Settings, then Billing. Every invoice is there as a PDF, and you can add a VAT number or a different billing address.",
    keywords: ["receipt", "vat"],
  },
  {
    id: "export",
    category: "Account",
    question: "Can I export my data?",
    answer: "Any time, from Settings → Data. Exports include every project and file in their original formats.",
  },
  {
    id: "delete",
    category: "Account",
    question: "What happens when I delete my account?",
    answer: "Your workspace is removed after 30 days. Until then you can restore it by signing back in.",
  },
  {
    id: "sso",
    category: "Security",
    question: "Do you support single sign-on?",
    answer: "Yes, on the Business plan, with any SAML 2.0 provider, including Okta, Microsoft Entra ID and Google Workspace.",
    keywords: ["saml", "okta"],
  },
  {
    id: "encryption",
    category: "Security",
    question: "Is my data encrypted?",
    answer: "Data is encrypted in transit with TLS 1.3 and at rest with AES-256. Backups are encrypted with separate keys.",
  },
];

export function FaqDemo({ compact = false }: { compact?: boolean }) {
  return (
    <Faq
      title={compact ? undefined : "Questions, answered"}
      items={compact ? ITEMS.slice(0, 3) : ITEMS}
      categories={compact ? undefined : ["Billing", "Account", "Security"]}
      searchable={!compact}
      emptyState={
        <>
          Still stuck?{" "}
          <a href="#contact" className="font-medium text-su-fg underline underline-offset-4">
            Write to us
          </a>{" "}
          and we&rsquo;ll reply within a day.
        </>
      }
      className={compact ? "w-[min(24rem,calc(100vw-3rem))]" : "w-[min(44rem,calc(100vw-3rem))]"}
    />
  );
}
