# Notification Bell

A bell with an unread count; new notifications swing it once.

## Spec

When `count` grows, the bell swings about its top (`distance.bellSwing`, decaying, `dur.slow × 2`): a rare moment,
so a little expressive. The count badge rolls (`travel.*`). The panel grows from the bell (`scale.enter`, `dur.base`).

**Patterns.** Frequency sets intensity (§3). Tokens: `distance.bellSwing|tooltipOffset`, `travel.*`, `scale.*`, `dur.*`.

### API

`<NotificationBell count={n} onOpen?={markRead} label?>{list}</NotificationBell>`

### Accessibility

Button named "Notifications, 3 unread" with `aria-expanded`; the panel is a named region; Escape closes and
refocuses; outside presses close.
**Reduced motion:** no swing or roll.

### Acceptance checks

1. Named by the count; opens a panel; Escape closes and refocuses. *(unit)*
2. No count: plain name, no badge. *(unit)*
