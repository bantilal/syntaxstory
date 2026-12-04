export function sip(monthly: number, yearlyReturn: number, years: number, stepUp = 0) {
  const r = yearlyReturn / 1200;
  let value = 0, invested = 0, amount = monthly;
  const rows: { year: number; invested: number; value: number }[] = [];
  const months = Math.min(Math.round(years * 12), 600);
  for (let m = 1; m <= months; m++) {
    value = (value + amount) * (1 + r); invested += amount;
    if (m % 12 === 0) { rows.push({ year: m / 12, invested, value }); amount *= 1 + stepUp / 100; }
  }
  return { invested, value, returns: value - invested, rows };
}
