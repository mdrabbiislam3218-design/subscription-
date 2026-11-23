export const DHAKA_TIMEZONE = 'Asia/Dhaka';

export function parseOrderDate(order: { createdAt?: string; date?: string } | null | undefined): Date | null {
  if (!order) return null;
  if (order.createdAt) {
    const ms = Date.parse(order.createdAt);
    if (Number.isFinite(ms)) return new Date(ms);
  }
  if (order.date) {
    const ms = Date.parse(order.date);
    if (Number.isFinite(ms)) return new Date(ms);
  }
  return null;
}

export function getOrderTimestampMs(order: { createdAt?: string; date?: string } | null | undefined): number {
  const parsed = parseOrderDate(order);
  return parsed ? parsed.getTime() : 0;
}

export function formatDhakaDateTime(input: Date | string): string {
  const dateObj = input instanceof Date ? input : new Date(Date.parse(input));
  if (Number.isNaN(dateObj.getTime())) {
    return typeof input === 'string' ? input : '';
  }
  return new Intl.DateTimeFormat('en-US', {
    timeZone: DHAKA_TIMEZONE,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(dateObj);
}

export function formatOrderDateTime(order: { createdAt?: string; date?: string } | null | undefined): string {
  if (!order) return '—';
  const parsed = parseOrderDate(order);
  if (parsed) {
    return `${formatDhakaDateTime(parsed)} (BD)`;
  }
  return order.date || '—';
}

export function getDhakaDateKey(dateObj: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: DHAKA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(dateObj);
}

export function getDhakaDayRange(daysCount: number): Array<{ dateKey: string; label: string; fullDate: string }> {
  const todayKey = getDhakaDateKey(new Date());
  const [y, m, d] = todayKey.split('-').map(Number);
  const result: Array<{ dateKey: string; label: string; fullDate: string }> = [];

  for (let i = daysCount - 1; i >= 0; i--) {
    const dayUtc = new Date(Date.UTC(y, m - 1, d - i, 12, 0, 0));
    const dateKey = dayUtc.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric'
    }).format(dayUtc);
    const fullDate = new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(dayUtc);
    result.push({ dateKey, label, fullDate });
  }

  return result;
}
