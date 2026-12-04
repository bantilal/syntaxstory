export const keepRatio = (value: number, from: number, to: number) => Math.max(1, Math.round((value * to) / from));
