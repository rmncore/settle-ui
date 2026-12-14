"use client";

import { MegaMenu } from "@/components/mega-menu";

const link =
  "block rounded-su-sm py-1.5 text-sm text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent";

function Column({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-su-muted">{title}</p>
      <ul>
        {items.map((i) => (
          <li key={i}>
            <a href="#" className={link}>
              {i}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MegaMenuDemo() {
  return (
    <div className="flex min-h-80 w-full justify-center self-start pt-4">
      <MegaMenu
        sections={[
          {
            label: "Products",
            content: (
              <div className="grid w-[30rem] grid-cols-3 gap-6">
                <Column title="Laptops" items={["Air 13", "Air 15", "Pro 14", "Pro 16"]} />
                <Column title="Desktops" items={["Mini", "Studio", "Display"]} />
                <Column title="Accessories" items={["Keyboard", "Trackpad", "Cables"]} />
              </div>
            ),
          },
          {
            label: "Solutions",
            content: (
              <div className="grid w-80 grid-cols-2 gap-6">
                <Column title="By team" items={["Design", "Engineering", "Education"]} />
                <Column title="By size" items={["Startups", "Enterprise"]} />
              </div>
            ),
          },
          { label: "Support", content: <Column title="Get help" items={["Repairs", "Warranty", "Contact us", "Community"]} /> },
        ]}
      />
    </div>
  );
}
