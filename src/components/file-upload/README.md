# File Upload

A drop zone and an upload list: rows arrive in place, progress eases toward each new value, finished
rows draw a tick, and removed rows fold away while the rest close the gap.

## Spec

**Drop zone.** A dashed `--su-radius-xl` area with an upload icon, title and hint. Dragging files over
it tints it with the accent and lifts the icon 3px (`spring.snappy`). It's a `<label>` for a visually
hidden native file input, so clicking, keyboard and screen readers use the platform picker.

**Rows.** Each upload is a card: file-type tag, name, status line and actions. New rows scale up from
`scale.enter` and fade in; the rows around them shift with a transform-only layout animation
(`spring.layout`). Progress is a 2px accent line (`scaleX`) that eases to each new value over
`dur.base`. Finished rows draw a tick; failed rows show the error and Retry. Removing a row pops it
out of the flow so the rest glide up while it fades.

**Patterns.** Upload progress (§10), layout reorders (§4). Tokens: `scale.enter`, `spring.layout|snappy`,
`dur.fast|base`, `exitDur`, `ease.out|standard`.

### API

You run the uploads; the component draws them.

```tsx
<FileUpload items={uploads} onFilesAdded={start} onRetry={retry} onRemove={remove} hint="PDF or PNG, up to 20 MB" />
```

| Prop | Notes |
|---|---|
| `items` | `{ id, name, size, progress (0–1), status: "uploading" \| "done" \| "error", error? }[]`. |
| `onFilesAdded` | Files from the picker or a drop. |
| `onRetry`, `onRemove` | Show Retry / remove buttons. |
| `accept`, `multiple` | Passed to the input (`multiple` also limits drops to one file). |
| `title`, `hint` | Drop zone text. |
| `className`, rest | On the wrapper. |

### Edge cases

- **Progress arriving in bursts:** each update retargets the bar from where it is.
- **Choosing the same file twice:** the input is reset after each pick, so it fires again.
- **Long names:** truncate.
- **Many files:** the list grows; put it in a scroll container if needed.
- **SSR:** renders the list as given.

### Accessibility

Native file input (focus ring drawn on the zone via `:has(:focus-visible)`), described by the hint.
Each uploading row has a visually hidden `progress` element; a polite status reads "n of m uploaded".
Retry and remove buttons name their file.

**Reduced motion:** rows fade only, bars jump, ticks fade in, the icon doesn't lift.

### Acceptance checks

1. Files chosen through the labelled input reach `onFilesAdded`. *(unit)*
2. Drops are accepted (respecting `multiple`) and highlight while over. *(unit)*
3. Status lines, progress semantics and the summary are correct. *(unit)*
4. Retry and remove call back with the id. *(unit)*
5. Progress animates `transform` only. *(e2e)*
