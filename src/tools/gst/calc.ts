export function gst(amount: number, rate: number, mode: 'add' | 'remove') {
  const net = mode === 'add' ? amount : (amount * 100) / (100 + rate);
  const tax = mode === 'add' ? (amount * rate) / 100 : amount - net;
  return { net, tax, total: net + tax, cgst: tax / 2, sgst: tax / 2 };
}
