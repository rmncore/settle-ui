# PaymentStatus

One surface for the life of a payment: processing, then a drawn tick and receipt, or a clear decline.

## Spec

**Processing.** A 56px disc with a turning arc (`su-spin`, linear), "Processing payment", the amount,
the payee, and receipt labels with placeholder bars where the values will be.

**Succeeded.** The arc closes into a ring and fades back as the disc takes the accent; the tick
draws (`dur.slow`); the title crossfades with a 2px blur; receipt values fade up one after another
(`stagger.base`) as their placeholders fade out; the success actions appear.

**Failed.** The arc fades, a cross draws, the receipt gives way to the reason, failure actions appear.

Every state shares one footprint: titles, receipt/reason and actions are layers in one grid cell, so
the card never changes size (CLS 0).

### API

`status`, `amount`, `currency?`, `locale?`, `payee?`, `details?: { label, value }[]`, `errorMessage?`,
`titles?`, `actions?: Partial<Record<status, ReactNode>>`.

### Accessibility

`section` named by the current title, `aria-busy` while processing, and a `role="status"` that
announces each new title. Hidden layers are `inert` and `aria-hidden`. **Reduced motion:** no spin;
marks and values fade in.

### Acceptance checks

1. Processing: busy, announced, values pending. *(unit)*
2. Success: values appear, region renamed, success actions shown. *(unit)*
3. Failure: reason and only failure actions. *(unit)*
4. Every title reserves space; the card's height is the same in all states. *(unit, e2e)*

## Design-system exceptions

- The spinner turns only in the `processing` status and is static under reduced motion.
