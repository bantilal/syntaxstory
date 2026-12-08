// Pastel colour of a category's icon tile in design v2 (see clay.css, .iconwell[data-tone]).
const TONES: Record<string, string> = { 'qr-code': 'violet', image: 'blue', pdf: 'pink', finance: 'green', text: 'amber', student: 'orange' };
export const toneOf = (categorySlug: string) => TONES[categorySlug] ?? 'violet';
