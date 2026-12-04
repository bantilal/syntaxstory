export function emi(principal: number, yearlyRate: number, months: number) {
  if (!(principal > 0) || !(months > 0) || !(yearlyRate >= 0)) return 0;
  const r = yearlyRate / 1200;
  if (r === 0) return principal / months;
  const f = (1 + r) ** months;
  return (principal * r * f) / (f - 1);
}
export function schedule(principal: number, yearlyRate: number, months: number) {
  const pay = emi(principal, yearlyRate, months), r = yearlyRate / 1200;
  let balance = principal;
  return Array.from({ length: pay ? Math.min(Math.round(months), 600) : 0 }, (_, i) => {
    const interest = balance * r, part = Math.min(pay - interest, balance);
    balance = Math.max(0, balance - part);
    return { month: i + 1, interest, principal: part, balance };
  });
}
export function byYear(rows: ReturnType<typeof schedule>) {
  const out: { year: number; interest: number; principal: number; balance: number }[] = [];
  for (const r of rows) {
    const year = Math.ceil(r.month / 12);
    const y = (out[year - 1] ??= { year, interest: 0, principal: 0, balance: 0 });
    y.interest += r.interest; y.principal += r.principal; y.balance = r.balance;
  }
  return out;
}
