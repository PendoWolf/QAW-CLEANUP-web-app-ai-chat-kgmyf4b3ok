// Pendo Track Events. The Pendo agent attaches the visitor and account to every event,
// so the properties here never include ids for them.

type TrackPropertyValue = string | number | boolean | string[] | undefined;

export type TrackProperties = Record<string, TrackPropertyValue>;

interface PendoAgent {
  track: (event: string, properties?: TrackProperties) => void;
}

declare global {
  interface Window {
    pendo?: PendoAgent;
  }
}

/** Sends a Pendo Track Event. Does nothing when the Pendo agent isn't loaded, and never throws. */
export function trackEvent(event: string, properties: TrackProperties = {}): void {
  try {
    window.pendo?.track(event, properties);
  } catch {
    // Tracking must never break the app.
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Parses a trip date ("YYYY-MM-DD") as a UTC day, or returns null when it isn't a date. */
function parseTripDate(date: string): number | null {
  const time = Date.parse(`${date}T00:00:00Z`);
  return Number.isNaN(time) ? null : time;
}

/** The number of days a trip lasts, counting both the start and end days. */
export function tripLengthDays(startDate: string, endDate: string): number | undefined {
  const start = parseTripDate(startDate);
  const end = parseTripDate(endDate);
  if (start === null || end === null) return undefined;
  return Math.round((end - start) / DAY_MS) + 1;
}

/** The number of days from today until a trip starts. Negative when it has already started. */
export function daysUntilStart(startDate: string): number | undefined {
  const start = parseTripDate(startDate);
  if (start === null) return undefined;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((start - today) / DAY_MS);
}

/** Keeps a free-text property value short, so the event stays within Pendo's size limit. */
export function truncate(value: string, maxLength = 100): string {
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}
