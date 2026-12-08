import Link from 'next/link';
import Badge from '../ui/Badge';
import Icon from '../ui/Icon';
import { readMinutes, type Post } from '@/collections/queries';
import { date } from '@/lib/format';

const ICONS: Record<string, string> = { Finance: 'rupee', Image: 'image', PDF: 'file', 'QR codes': 'qr', Guides: 'book' };
export default function GuideCard({ post }: { post: Post }) {
  return (
    <Link className="card guide-card lift" href={`/blog/${post.slug}/`}>
      {post.cover_image
        ? <img className="cover" src={post.cover_image} alt="" loading="lazy" style={{ objectFit: 'cover', width: '100%' }} />
        : <span className="cover" aria-hidden="true"><Icon name={ICONS[post.category] ?? 'book'} size={34} /></span>}
      <span><Badge tone="teal">{post.category || 'Guide'}</Badge></span>
      <h3>{post.title}</h3>
      <p>{readMinutes(post.body)} min read · Updated {date(post.updated_at)}</p>
    </Link>
  );
}
