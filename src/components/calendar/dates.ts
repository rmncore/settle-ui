/**
 * Calendar dates as ISO strings ("2026-12-13"), computed in UTC so a date
 * never shifts with the viewer's time zone.
 */

export type IsoDate = string;

const DAY = 86_400_000;

export const toUtc = (iso: IsoDate) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y!, m! - 1, d!);
};
export const fromUtc = (t: number): IsoDate => new Date(t).toISOString().slice(0, 10);
export const addDays = (iso: IsoDate, n: number) => fromUtc(toUtc(iso) + n * DAY);
export const monthOf = (iso: IsoDate) => iso.slice(0, 7);
export const dayOfWeek = (iso: IsoDate) => new Date(toUtc(iso)).getUTCDay();

/** Same day-of-month in another month, clamped to its last day. */
export function addMonths(iso: IsoDate, n: number): IsoDate {
  const d = new Date(toUtc(iso));
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return fromUtc(Date.UTC(y, m, Math.min(d.getUTCDate(), last)));
}

/** First day of a "YYYY-MM" month. */
export const firstOfMonth = (month: string): IsoDate => `${month}-01`;

/** 6×7 days covering `month`, starting on `weekStartsOn` (0 = Sunday). */
export function monthGrid(month: string, weekStartsOn: number): IsoDate[][] {
  const first = firstOfMonth(month);
  const offset = (dayOfWeek(first) - weekStartsOn + 7) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
}

export const todayIso = (): IsoDate => {
  const now = new Date();
  return fromUtc(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};
