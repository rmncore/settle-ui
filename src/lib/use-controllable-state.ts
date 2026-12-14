"use client";

import { useCallback, useState } from "react";

/**
 * State that can be controlled (`value` + `onChange`) or uncontrolled
 * (`defaultValue`). Every stateful settle-ui component uses this so the
 * `value` / `defaultValue` / `onValueChange` contract is identical.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value: T | undefined;
  defaultValue: T;
  onChange?: ((next: T) => void) | undefined;
}): [T, (next: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  const setValue = useCallback(
    (next: T) => {
      if (Object.is(next, current)) return;
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [current, isControlled, onChange],
  );

  return [current, setValue];
}
