export type Mode = 'of' | 'is' | 'change';
export function percentage(x: number, y: number, mode: Mode): { value: number; steps: string } | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (mode === 'of') return { value: (y * x) / 100, steps: `${y} x ${x} / 100` };
  if (mode === 'is') return y === 0 ? null : { value: (x / y) * 100, steps: `${x} / ${y} x 100` };
  return x === 0 ? null : { value: ((y - x) / Math.abs(x)) * 100, steps: `(${y} - ${x}) / ${Math.abs(x)} x 100` };
}
