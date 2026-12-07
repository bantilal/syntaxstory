'use client';
import { startTransition, useActionState, useState } from 'react';
import Link from 'next/link';
import Badge from '../ui/Badge';
import { Notice } from './Forms';
import { FaqEditor, RichEditor } from './Editor';
import { savePost } from '@/app/(admin)/admin/actions';
import type { Post } from '@/collections/queries';

export default function PostEditor({ post, tools, categories, faqs, schedule, statusLabel }: { post: Partial<Post>; tools: { id: number; name: string }[]; categories: string[]; faqs: { question: string; answer: string }[]; schedule: string; statusLabel: string }) {
  const [state, action, busy] = useActionState(savePost, null);
  const [body, setBody] = useState(post.body ?? '');
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const input = (name: string, label: string, value: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} className="input" defaultValue={value} {...extra} /></div>
  );
  return (
    <form className="card" data-own-busy onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => action(data)); }}>
      <input type="hidden" name="id" value={post.id ?? 0} />
      <Notice state={state} />
      <input name="title" className="input title-input" defaultValue={post.title ?? ''} placeholder="Guide title" aria-label="Title" required maxLength={150} />
      <RichEditor name="body" value={body} onChange={setBody} />
      <div className="pair section">
        <div className="field"><label htmlFor="tool_id">Related tool</label><select id="tool_id" name="tool_id" className="input" defaultValue={post.tool_id ?? 0}><option value={0}>None</option>{tools.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
        {input('tags', 'Tags (comma separated)', post.tags ?? '')}
      </div>
      <div className="pair">
        <div className="field"><label htmlFor="category">Category</label><select id="category" name="category" className="input" defaultValue={post.category ?? ''}><option value="">None</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
        {input('author', 'Author', post.author ?? '')}
      </div>
      <div className="pair">{input('slug', 'URL  /blog/', post.slug ?? '', { placeholder: 'made from the title' })}{input('publish_at', 'Schedule (India time)', schedule, { type: 'datetime-local' })}</div>
      {input('excerpt', 'Short summary', post.excerpt ?? '', { maxLength: 300 })}
      <div className="pair">{input('seo_title', 'SEO title (optional)', post.seo_title ?? '', { maxLength: 100 })}{input('seo_description', 'Meta description (optional)', post.seo_description ?? '', { maxLength: 220 })}</div>
      <div className="label" style={{ marginBottom: 8 }}>FAQ</div>
      <FaqEditor initial={faqs} />
      <div className="actions section" style={{ justifyContent: 'space-between' }}>
        <Badge tone={post.status === 'live' ? 'ok' : 'warn'}>{`${statusLabel} · ${words} words`}</Badge>
        <div className="actions">
          {post.status === 'live' && <button className="btn" name="intent" value="unpublish" disabled={busy}>Unpublish</button>}
          <Link className="btn" href="/admin/guides/">Cancel</Link>
          <button className="btn" name="intent" value="save" disabled={busy}>Save</button>
          <button className="btn primary" name="intent" value="publish" disabled={busy}>Publish</button>
        </div>
      </div>
    </form>
  );
}
