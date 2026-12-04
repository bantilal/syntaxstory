export function fd(principal: number, yearlyRate: number, years: number, perYear = 4) {
  const maturity = principal * (1 + yearlyRate / 100 / perYear) ** (perYear * years);
  return { maturity, interest: maturity - principal };
}
