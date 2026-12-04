import Link from 'next/link';
import Badge from '../ui/Badge';
import { readMinutes, type Post } from '@/collections/queries';

const TONES: Record<string, string> = { Finance: 'teal', Image: 'violet', PDF: 'warn' };
export default function GuideCard({ post }: { post: Post }) {
  return (
    <Link className="card tile lift" href={`/blog/${post.slug}/`}>
      <span><Badge tone={TONES[post.category] ?? 'teal'}>{post.category || 'Guide'}</Badge></span>
      <h3 style={{ margin: 0 }}>{post.title}</h3>
      <p>{readMinutes(post.body)} min read</p>
    </Link>
  );
}
