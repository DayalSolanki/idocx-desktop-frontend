const startOfDay = (d: Date): number => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Just now", "Today, 10:30", "Yesterday" or "Mon, 16 Dec". */
export function formatWhen(ts: number, now: Date = new Date(), locale?: string): string {
  const d = new Date(ts);
  if (now.getTime() - ts < 60_000) return 'Just now';
  const days = Math.round((startOfDay(now) - startOfDay(d)) / 86_400_000);
  if (days === 0) return `Today, ${d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`;
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}
