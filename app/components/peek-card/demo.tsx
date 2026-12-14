"use client";

import { PeekCard } from "@/components/peek-card";

const Profile = ({ name, role, note }: { name: string; role: string; note: string }) => (
  <span className="block">
    <span className="block font-medium">{name}</span>
    <span className="block text-xs text-su-muted">{role}</span>
    <span className="mt-2 block text-su-muted">{note}</span>
  </span>
);

const link = "font-medium underline decoration-su-border underline-offset-4 outline-none hover:decoration-su-fg focus-visible:ring-2 focus-visible:ring-su-accent rounded-sm";

export function PeekCardDemo() {
  return (
    <p className="max-w-md text-center text-base leading-relaxed text-su-muted">
      The analytical engine design was annotated by{" "}
      <PeekCard content={<Profile name="Ada Lovelace" role="Mathematician · 1815–1852" note="Wrote the first published algorithm intended for a machine." />}>
        <a href="#ada" className={link}>
          Ada Lovelace
        </a>
      </PeekCard>{" "}
      and later revisited by{" "}
      <PeekCard content={<Profile name="Grace Hopper" role="Computer scientist · 1906–1992" note="Built the first compiler and popularised the word “debugging”." />}>
        <a href="#grace" className={link}>
          Grace Hopper
        </a>
      </PeekCard>
      .
    </p>
  );
}
