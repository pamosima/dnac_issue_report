const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const monthFormat = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: Date): string {
  return dayFormat.format(date);
}

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Formats YYYY, YYYY-MM or YYYY-MM-DD without implying more precision than is known. */
export function formatPartialDate(value: string): string {
  const [year, month, day] = value.split('-');
  if (!year) return value;
  if (!month) return year;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day ?? 1)));
  return day ? dayFormat.format(date) : monthFormat.format(date);
}

/** Sortable ISO key; coarse dates are placed in the middle of their period. */
export function partialDateSortKey(value: string): string {
  const [year, month, day] = value.split('-');
  if (!month) return `${year}-06-30`;
  if (!day) return `${year}-${month}-15`;
  return value;
}

export function compareDescending(a: string, b: string): number {
  return partialDateSortKey(b).localeCompare(partialDateSortKey(a));
}

/** "CHNUG #5, 12 November 2026". Skips a bare year that the event name already contains. */
export function eventWhen(event: string, eventDate: string): string {
  if (/^\d{4}$/.test(eventDate) && event.includes(eventDate)) return event;
  return `${event}, ${formatPartialDate(eventDate)}`;
}
