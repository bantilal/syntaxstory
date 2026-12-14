import type { MetadataRoute } from 'next';
import { getCategories, getPosts, getTools, toolPath } from '@/collections/queries';
import { abs } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, tools, posts] = await Promise.all([getCategories(), getTools(), getPosts()]);
  return [
    ...['/', '/blog/', '/tutorial/', '/app/', '/about/', '/contact/', '/privacy-policy/', '/terms/', '/disclaimer/'].map((p) => ({ url: abs(p) })),
    ...cats.filter((c) => tools.some((t) => t.category_id === c.id && t.status === 'live')).map((c) => ({ url: abs(`/${c.slug}/`) })),
    ...tools.filter((t) => t.status === 'live').map((t) => ({ url: abs(toolPath(t)), lastModified: t.updated_at })),
    ...posts.map((p) => ({ url: abs(`/blog/${p.slug}/`), lastModified: p.updated_at })),
  ];
}
