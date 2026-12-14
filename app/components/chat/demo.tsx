"use client";

import { useEffect, useRef, useState } from "react";
import { AiResponse } from "@/components/ai-response";
import { Chat, type ChatMessage } from "@/components/chat";
import { PromptInput } from "@/components/prompt-input";
import { useDemoStream } from "../ai-response/use-demo-stream";

const REPLIES: { match: RegExp; answer: string }[] = [
  {
    match: /deposit/i,
    answer:
      "Your deposit is £1,850, held in a protection scheme. The landlord has 10 days after you move out to propose deductions, and anything over normal wear and tear needs evidence, such as the move-in inventory you signed on 3 June.",
  },
  {
    match: /pet|dog|cat/i,
    answer: "Pets need written consent (clause 14). The landlord can't refuse unreasonably, but can ask for a higher deposit, capped at three weeks' rent.",
  },
];
const FALLBACK =
  "I couldn't find that in your lease. The closest section is clause 11 on repairs: the landlord handles structure, heating and hot water; you cover anything you damage. Want me to draft an email asking them directly?";

const SEED: ChatMessage[] = [
  { id: "s1", role: "user", content: "When can I leave early?", time: "09:40" },
  {
    id: "s2",
    role: "assistant",
    content:
      "After the first twelve months, with two months' written notice (clause 9.2). The earliest date is 31 May 2027.",
    time: "09:40",
  },
  { id: "s3", role: "user", content: "Do I need to give notice in writing?", time: "09:41" },
  {
    id: "s4",
    role: "assistant",
    content: "Yes. Email counts, but send it by post too and keep proof of delivery.",
    time: "09:41",
  },
];

function StreamedReply({ answer }: { answer: string }) {
  const { text, status } = useDemoStream(answer, { thinkMs: 0 });
  return <AiResponse text={text} status={status === "thinking" ? "streaming" : status} />;
}

const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

export function ChatDemo({ compact = false }: { compact?: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>(SEED);
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = (text: string) => {
    const id = crypto.randomUUID();
    setMessages((m) => [...m, { id, role: "user", content: text, time: now() }]);
    setTyping(true);
    const answer = REPLIES.find((r) => r.match.test(text))?.answer ?? FALLBACK;
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id: `${id}-r`, role: "assistant", content: <StreamedReply answer={answer} />, time: now() }]);
    }, 900);
  };

  return (
    <Chat
      label="Lease assistant"
      messages={messages}
      typing={typing}
      className={compact ? "h-[22rem] w-[min(30rem,calc(100vw-3rem))]" : "h-[min(40rem,70svh)] w-[min(40rem,calc(100vw-3rem))]"}
      composer={<PromptInput placeholder="Ask about deposits, pets, repairs…" onSubmit={send} busy={typing} onStop={() => {}} />}
    />
  );
}
