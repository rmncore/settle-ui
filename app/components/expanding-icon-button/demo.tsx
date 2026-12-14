"use client";

import { ExpandingIconButton } from "@/components/expanding-icon-button";

const Phone = () => (
  <svg viewBox="0 0 16 16" fill="none">
    <path
      d="M3.5 2.5h2l1 3-1.5 1a7 7 0 0 0 4.5 4.5l1-1.5 3 1v2a1.5 1.5 0 0 1-1.5 1.5A10.5 10.5 0 0 1 2 4a1.5 1.5 0 0 1 1.5-1.5Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);
const Chat = () => (
  <svg viewBox="0 0 16 16" fill="none">
    <path d="M2.5 4A1.5 1.5 0 0 1 4 2.5h8A1.5 1.5 0 0 1 13.5 4v5A1.5 1.5 0 0 1 12 10.5H7L4 13v-2.5H4A1.5 1.5 0 0 1 2.5 9Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

export function ExpandingIconButtonDemo() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingIconButton icon={<Phone />} label="Book a call" />
      <ExpandingIconButton icon={<Chat />} label="Chat with a Specialist" />
    </div>
  );
}
