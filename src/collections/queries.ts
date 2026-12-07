// Read queries used by the public pages and the admin.
import { cache } from 'react';
import { q, one } from '../lib/db';
import { memo } from '../lib/cache';

export type Category = { id: number; name: string; slug: string; h1: string; description: string; seo_title: string; seo_description: string; icon: string; note: string; sort_order: number; is_active: boolean };
export type Tool = { id: number; category_id: number; name: string; slug: string; short_promise: string; component_key: string; icon: string; tag: string; seo_title: string; seo_description: string; seo_keywords: string; status: string; visible: boolean; publish_at: Date | null; guide_body: string; formula_text: string; related: string; index_status: string; version: number; updated_at: Date; category_slug: string; category_name: string };
export type Post = { id: number; title: string; slug: string; excerpt: string; body: string; category: string; tags: string; tool_id: number | null; cover_image: string; seo_title: string; seo_description: string; author: string; source: string; status: string; publish_at: Date | null; version: number; updated_at: Date };
export type Faq = { id: number; question: string; answer: string };

export const toolPath = (t: { category_slug: string; slug: string }) => `/${t.category_slug}/${t.slug}/`;
export const TOOL_SELECT = 'select t.*, c.slug as category_slug, c.name as category_name from tools t join categories c on c.id=t.category_id';
// Public = visible, live or "soon", and any scheduled time has passed.
const PUBLIC_TOOL = "t.visible and t.status in ('live','soon') and (t.publish_at is null or t.publish_at<=now()) and c.is_active";
export const PUBLIC_POST = "status='live' and (publish_at is null or publish_at<=now())";

export const getCategories = cache(() => memo('categories', () => q<Category>('select * from categories where is_active order by sort_order, id')));
export const getTools = cache(() => memo('tools', () => q<Tool>(`${TOOL_SELECT} where ${PUBLIC_TOOL} order by c.sort_order, t.sort_order, t.id`)));
export const getPosts = cache(() => memo('posts', () => q<Post>(`select * from posts where ${PUBLIC_POST} order by coalesce(publish_at, updated_at) desc, id`)));
export const getFaqs = (scope: string, ref = 0) => memo(`faqs:${scope}:${ref}`, () => q<Faq>('select * from faqs where scope=$1 and ref_id=$2 order by sort_order, id', [scope, ref]));
export const findRedirect = (from: string) => one<{ to_path: string; code: number }>('select to_path, code from redirects where from_path=$1', [from]);
export const readMinutes = (text: string) => Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
