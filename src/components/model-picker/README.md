# Model Picker

A compact switcher for the model behind an AI composer. The list grows out of the trigger, a
highlight glides between rows, and the trigger's label rolls to the new name.

## Spec

**At rest.** A quiet pill: the model name and a small chevron. Hover tints it (`dur.fast`).

**Open.** A list of models, each with its name, an optional tag ("New") in the accent and one line on
what it is good at. The selected model has a check. The list grows from the trigger's corner
(`scale.enter` + opacity + a few px toward the trigger, `dur.base`, `ease.out`); it closes ~25%
faster. With `side="top"` it opens upward (inside a composer at the bottom of the screen).

**Moving through it.** One highlight glides between rows (`layoutId`, `spring.snappy`). Pickers are
used constantly, so the motion is short and has no overshoot you'd notice.

**Choosing.** The list closes and the trigger's label rolls: the old name lifts out and the new one
rises in (`travel.flip`, `dur.base`).

**Patterns.** Popover from its trigger, shared-element highlight (§4). Tokens: `dur.*`, `ease.out`,
`scale.enter`, `distance.tooltipOffset`, `spring.snappy`, `travel.flip`.

### API

```tsx
<ModelPicker options={models} defaultValue="atlas-3" side="top" onValueChange={setModel} />
```

| Prop | Type | Notes |
|---|---|---|
| `options` | `ModelOption[]` | `{ value, label, description?, tag?, disabled? }` |
| `value` / `defaultValue` / `onValueChange` | `string` | Defaults to the first enabled option. |
| `label` | `string` | Accessible name, default "Model". |
| `side` | `"top" \| "bottom"` | Where the list opens. |
| `className`, rest | | Spread on the root `div`. |

### Edge cases

- **Disabled models:** shown dimmed, skipped by arrows and typeahead, not choosable.
- **Long names:** the list is a fixed width and wraps descriptions; names stay on one line.
- **Rapid open/close:** enter and exit retarget from the current frame.
- **RTL:** opens from the start corner (`rtl:origin-*`).
- **SSR:** renders the closed trigger.

### Accessibility

Trigger: `aria-haspopup="listbox"`, `aria-expanded`, named "Model: Atlas 3". ArrowDown/Up opens. The
list is a `listbox` with `aria-activedescendant`: arrows, Home/End, first-letter typeahead, Enter or
Space chooses, Escape closes and refocuses the trigger, Tab closes. Outside presses close.

**Reduced motion:** the list and label fade at `dur.fast`; the highlight jumps instead of gliding.

### Acceptance checks

1. The trigger is named with the current model and opens a listbox on click or ArrowDown. *(unit)*
2. Arrow keys skip disabled models; Enter chooses and calls `onValueChange`. *(unit)*
3. Escape closes and returns focus to the trigger. *(unit)*
4. Typeahead jumps to the next model starting with the typed letter. *(unit)*
5. Keyboard-only: open, move, choose; the trigger shows the new name. *(e2e)*
