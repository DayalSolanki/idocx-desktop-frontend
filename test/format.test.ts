import { describe, expect, it } from 'vitest';
import { formatWhen, greeting } from '../src/renderer/lib/format';

const now = new Date(2026, 11, 22, 18, 30);

describe('formatWhen', () => {
  it('says "Just now" within a minute', () => expect(formatWhen(now.getTime() - 20_000, now)).toBe('Just now'));
  it('shows the time for earlier today', () => expect(formatWhen(new Date(2026, 11, 22, 9, 5).getTime(), now, 'en-GB')).toBe('Today, 09:05'));
  it('says "Yesterday"', () => expect(formatWhen(new Date(2026, 11, 21, 23, 0).getTime(), now)).toBe('Yesterday'));
  it('shows a short date for older files', () => expect(formatWhen(new Date(2026, 11, 15, 10, 0).getTime(), now, 'en-GB')).toBe('Tue 15 Dec'));
});

describe('greeting', () => {
  it('follows the hour', () => {
    expect(greeting(new Date(2026, 0, 1, 8))).toBe('Good morning');
    expect(greeting(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 0, 1, 20))).toBe('Good evening');
  });
});
