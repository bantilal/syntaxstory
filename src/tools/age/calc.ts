const DAY = 86400000;
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

export function age(dob: string, asOn: string) {
  const a = new Date(dob + 'T00:00:00Z'), b = new Date(asOn + 'T00:00:00Z');
  if (isNaN(+a) || isNaN(+b) || a > b) return null;
  const [y1, m1, d1] = [a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate()];
  let months = (b.getUTCFullYear() - y1) * 12 + (b.getUTCMonth() - m1);
  // The month anniversary is clamped to the month's last day (31 Jan -> 28 Feb).
  const anniversary = (n: number) => { const y = y1 + Math.floor((m1 + n) / 12), m = (m1 + n) % 12; return Date.UTC(y, m, Math.min(d1, daysIn(y, m))); };
  if (anniversary(months) > +b) months--;
  const days = Math.round((+b - anniversary(months)) / DAY);
  let year = b.getUTCFullYear();
  while (Date.UTC(year, m1, d1) < +b) year++; // 29 Feb rolls to 1 Mar in common years
  return { years: Math.floor(months / 12), months: months % 12, days, totalDays: Math.round((+b - +a) / DAY), nextBirthdayIn: Math.round((Date.UTC(year, m1, d1) - +b) / DAY) };
}
