import Link from 'next/link';
import Icon from '../ui/Icon';
import Badge from '../ui/Badge';
import type { Tool } from '@/collections/queries';

export default function ToolCard({ tool, heading: H = 'h3' }: { tool: Tool; heading?: 'h2' | 'h3' }) {
  const soon = tool.status === 'soon';
  const body = (
    <>
      <div className="tile-top"><span className="iconwell"><Icon name={tool.icon} /></span><Badge>{soon ? 'Soon' : tool.tag || 'Free'}</Badge></div>
      <H style={{ fontSize: 16, lineHeight: '22px', margin: 0 }}>{tool.name}</H>
      <p>{tool.short_promise}</p>
      <div className="tile-foot"><span className="small muted">Runs in your browser</span><span className="go"><Icon name="right" size={14} /></span></div>
    </>
  );
  return soon ? <div className="card tile soon">{body}</div> : <Link className="card tile lift" href={`/${tool.category_slug}/${tool.slug}/`}>{body}</Link>;
}
