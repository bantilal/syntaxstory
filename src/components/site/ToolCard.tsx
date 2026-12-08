import Link from 'next/link';
import Icon from '../ui/Icon';
import Badge from '../ui/Badge';
import type { Tool } from '@/collections/queries';
import { toneOf } from '@/lib/tone';

/** Compact tool card: coloured icon tile, name, one-line promise. */
export default function ToolCard({ tool, heading: H = 'h3' }: { tool: Tool; heading?: 'h2' | 'h3' }) {
  const soon = tool.status === 'soon';
  const tag = soon ? 'Soon' : tool.tag && tool.tag.toLowerCase() !== 'free' ? tool.tag : '';
  const body = (
    <>
      <span className="iconwell" data-tone={toneOf(tool.category_slug)}><Icon name={tool.icon} /></span>
      <H>{tool.name}{tag && <Badge>{tag}</Badge>}</H>
      <p>{tool.short_promise}</p>
    </>
  );
  return soon ? <div className="card tool-card soon">{body}</div> : <Link className="card tool-card lift" href={`/${tool.category_slug}/${tool.slug}/`}>{body}</Link>;
}
