"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent } from "react";
import {
  firstEnabled,
  lastEnabled,
  ListboxPopover,
  nextEnabled,
  optionId,
  useOutsidePress,
  type ListOption,
} from "@/components/select/listbox";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { useControllableState } from "@/lib/use-controllable-state";

export interface ComboboxProps
  extends Omit<ComponentPropsWithoutRef<"input">, "value" | "defaultValue" | "onChange" | "role" | "type"> {
  /** All choices; the list filters them as the user types. */
  options: ListOption[];
  /** Selected value (controlled). */
  value?: string | null;
  /** Initially selected value when uncontrolled. */
  defaultValue?: string | null;
  /** Called when the user picks an option. */
  onValueChange?: (value: string) => void;
  /** Shown when nothing matches. Default "No matches". */
  emptyText?: string;
  /** Custom matcher. Default: case-insensitive substring of the label. */
  filter?: (option: ListOption, query: string) => boolean;
  /** Class for the wrapper (`className` goes on the input). */
  rootClassName?: string;
}

const defaultFilter = (option: ListOption, query: string) =>
  option.label.toLowerCase().includes(query.trim().toLowerCase());

/** The label with the first match of `query` underlined. */
function Highlighted({ label, query }: { label: string; query: string }) {
  const q = query.trim();
  const at = q ? label.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (at < 0) return <>{label}</>;
  return (
    <>
      {label.slice(0, at)}
      <mark className="bg-transparent font-semibold text-su-fg underline decoration-su-accent decoration-2 underline-offset-4">
        {label.slice(at, at + q.length)}
      </mark>
      {label.slice(at + q.length)}
    </>
  );
}

/**
 * A searchable select: type to filter, arrows to move, Enter to pick. The
 * list grows from the field and a single highlight glides between results;
 * matches are underlined in place, never re-flowed.
 */
export function Combobox({
  options,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  emptyText = "No matches",
  filter = defaultFilter,
  className,
  rootClassName,
  disabled,
  placeholder = "Search…",
  onFocus,
  onBlur,
  ...rest
}: ComboboxProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((v: string | null) => void) | undefined,
  });
  const selected = options.find((o) => o.value === value);
  const { reduced } = useMotionPreference();
  const [query, setQuery] = useState<string | null>(null); // null: showing the selection
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const text = query ?? selected?.label ?? "";
  const results = query ? options.filter((o) => filter(o, query)) : options;

  const close = () => {
    setOpen(false);
    setQuery(null);
  };
  useOutsidePress(open, rootRef, close);

  const pick = (option: ListOption) => {
    setValue(option.value);
    close();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActive(firstEnabled(results));
        } else setActive((a) => (a < 0 ? firstEnabled(results) : nextEnabled(results, a, 1)));
        return;
      case "ArrowUp":
        event.preventDefault();
        if (open) setActive((a) => nextEnabled(results, a, -1));
        return;
      case "Home":
      case "End":
        if (!open) return;
        event.preventDefault();
        setActive(event.key === "Home" ? firstEnabled(results) : lastEnabled(results));
        return;
      case "Enter": {
        const option = results[active];
        if (open && option && !option.disabled) {
          event.preventDefault();
          pick(option);
        }
        return;
      }
      case "Escape":
        event.preventDefault();
        if (open) close();
        else setQuery("");
        return;
    }
  };

  return (
    <div ref={rootRef} className={cn("relative w-72", rootClassName)}>
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? optionId(listId, active) : undefined}
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        placeholder={placeholder}
        value={text}
        onChange={(event) => {
          const q = event.target.value;
          setQuery(q);
          setOpen(true);
          const next = q ? options.filter((o) => filter(o, q)) : options;
          setActive(firstEnabled(next));
        }}
        onFocus={(event) => {
          onFocus?.(event);
          event.currentTarget.select();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          close();
        }}
        onClick={() => {
          if (!open) {
            setOpen(true);
            setActive(Math.max(0, results.findIndex((o) => o.value === value)));
          }
        }}
        onKeyDown={onKeyDown}
        className={cn(
          "min-h-11 w-full rounded-su-md border border-su-border bg-su-surface px-3.5 text-sm shadow-su-sm outline-none placeholder:text-su-muted",
          "transition-colors duration-(--su-dur-fast) ease-su-standard",
          "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-bg",
          "disabled:cursor-not-allowed disabled:opacity-40",
          className,
        )}
        {...rest}
      />
      <ListboxPopover
        open={open}
        id={listId}
        options={results}
        selected={value}
        active={active}
        reduced={reduced}
        label={typeof rest["aria-label"] === "string" ? rest["aria-label"] : undefined}
        labelledBy={rest["aria-labelledby"]}
        onActive={setActive}
        onPick={pick}
        renderLabel={(o) => <Highlighted label={o.label} query={query ?? ""} />}
        empty={emptyText}
      />
      <span role="status" className="sr-only">
        {open && query ? `${results.length} result${results.length === 1 ? "" : "s"}` : ""}
      </span>
    </div>
  );
}
