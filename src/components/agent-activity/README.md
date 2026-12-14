# Agent Activity

What an agent is doing, step by step. The running step shows a live detail line, finished steps draw
a check and quiet down, and when the run is over the list folds into one summary line.

## Spec

**Header.** A full-width button: a spinner while working (a check or an alert glyph when finished or
stopped), the run's title, a done/total count in tabular figures and a chevron. When the run finishes
the title rolls up into the summary ("Found 3 itineraries in 14s", `dur.base`).

**Steps.** An ordered list joined by a hairline rail. Pending steps are a dashed ring at 60% opacity;
the running step has an accent spinner, full-strength text and a detail line that crossfades
(2px blur) each time it changes; done steps draw their check (`pathLength`, `dur.base`) and fade to
muted text with their duration on the end side. New steps rise a few px into place while the rest
make room (`layout="position"`, `spring.layout`).

**Folding.** Open while working. On finish it folds (clip-path wipe up, `exitDur(dur.base)`) unless
the user opened or closed it themselves; the header button toggles it at any time
(`spring.layout` wipe down).

**Patterns.** Choreography (§2.4: one step leads), drawn check, clip-path reveal. Tokens: `dur.*`,
`ease.out`, `spring.layout`, `distance.charRise|crossfadeBlur`, `cycle.spin`.

### API

```tsx
<AgentActivity title="Planning your Lisbon trip" steps={steps} summary="Found 3 itineraries in 14s" />
```

| Prop | Type | Notes |
|---|---|---|
| `steps` | `AgentStep[]` | `{ id, label, detail?, status: "pending" \| "running" \| "done" \| "error", duration? }` |
| `title` | `string` | Names the section and the header while working. |
| `summary` | `string` | Header once finished. Default "Completed N steps". |
| `className`, rest | | Spread on the root `section`. |

### Edge cases

- **No steps yet:** the header shows the title with 0/0; the list is empty.
- **Error:** the header shows the alert glyph; the failing step stays full strength; the list stays open.
- **Mounted finished (or SSR):** checks are already drawn and the list is folded.
- **Rapid updates:** detail crossfades retarget; layout springs retarget.
- **Long labels:** wrap; detail lines truncate.

### Accessibility

`section` named by the title; the header is a disclosure button (`aria-expanded`, `aria-controls`).
Steps are an `ol`; the running one has `aria-current="step"`; each label carries its status in
visually hidden text ("…, done"). A status region announces the finish or the failure once, not
every step.

**Reduced motion:** no rise, wipe or draw; checks and text fade at `dur.fast`; spinners stop.

### Acceptance checks

1. The running step has `aria-current="step"` and shows its detail. *(unit)*
2. Each step exposes its status as text. *(unit)*
3. Finishing folds the list, shows the summary and announces it. *(unit)*
4. The header toggles the list; a user choice survives the finish. *(unit)*
5. An error keeps the list open and announces the failed step. *(unit)*
6. Demo: steps advance and the list folds at the end. *(e2e)*
