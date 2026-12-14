"use client";

import { Button } from "@/components/button";
import { ProfileCard } from "@/components/profile-card";

export function ProfileCardDemo({ compact = false }: { compact?: boolean }) {
  return (
    <ProfileCard
      name="Mira Okafor"
      subtitle="Product designer at Fieldwork"
      bio="Designing calm software for busy teams. Previously maps and payments."
      followers={2318}
      stats={[
        { label: "Following", value: 184 },
        { label: "Projects", value: 42 },
      ]}
      actions={compact ? undefined : <Button variant="secondary">Message</Button>}
      className={compact ? "max-w-[19rem]" : undefined}
    />
  );
}
