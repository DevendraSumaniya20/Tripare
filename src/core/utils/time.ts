const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;

/** "just now", "5 minutes ago", "2 hours ago", "3 days ago". */
export function formatRelativeTime(timestamp: number, now: number): string {
  const diff = Math.max(0, now - timestamp);
  if (diff < MINUTE) {
    return 'just now';
  }
  if (diff < HOUR) {
    return plural(Math.floor(diff / MINUTE), 'minute');
  }
  if (diff < DAY) {
    return plural(Math.floor(diff / HOUR), 'hour');
  }
  return plural(Math.floor(diff / DAY), 'day');
}
