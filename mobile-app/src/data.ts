// The tool and blog catalogue bundled with the app (works offline).
import catalog from './catalog.json';

export type Tool = { slug: string; name: string; key: string; icon: string; promise: string; cat: string };
export type Post = { slug: string; title: string; category: string; excerpt: string; body: string };
export const SITE = 'https://quicktoolbox.numskillz.in';
export const CATEGORIES = catalog.categories as { slug: string; name: string; description: string }[];
export const TOOLS = catalog.tools as Tool[];
export const POSTS = catalog.posts as Post[];
export const PRESETS = catalog.presets as { id: number; name: string; width: number; height: number; max_kb: number }[];
export const TONES: Record<string, string> = { finance: 'green', image: 'blue', pdf: 'pink', text: 'amber', student: 'orange', 'qr-code': 'violet' };
export const POPULAR = ['compress-image', 'qr-code-generator', 'pdf-to-jpg', 'merge-pdf', 'emi-calculator', 'photo-signature-resizer'];
export const tool = (slug: string) => TOOLS.find((t) => t.slug === slug);
