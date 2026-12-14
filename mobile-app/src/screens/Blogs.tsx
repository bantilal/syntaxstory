import { useState } from 'react';
import { markdown } from '@/lib/markdown';
import { POSTS, tool } from '../data';
import { PostRow, ToolRow, TopBar } from '../ui';

export function Blogs() {
  const [cat, setCat] = useState('');
  const cats = [...new Set(POSTS.map((p) => p.category).filter(Boolean))];
  const [first, ...rest] = cat ? POSTS.filter((p) => p.category === cat) : POSTS;
  return (
    <>
      <TopBar title="Blogs" sub="New technology and tool tips" />
      <div className="m-chips">{['', ...cats].map((c) => <button type="button" key={c} aria-pressed={cat === c} onClick={() => setCat(c)}>{c || 'All'}</button>)}</div>
      {first && (
        <a className="m-feature" href={`#/blog/${first.slug}`}>
          <span className="m-badge">{first.category}</span><h2>{first.title}</h2><p>{first.excerpt}</p>
        </a>
      )}
      <div className="m-list">{rest.map((p) => <PostRow key={p.slug} p={p} />)}</div>
    </>
  );
}

export function Blog({ slug }: { slug: string }) {
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return (<><TopBar title="Blogs" back /><p className="m-empty">This blog is not in the app.</p></>);
  const related = POSTS.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 3);
  const linked = tool((p.body.match(/\]\(\/[a-z-]+\/([a-z0-9-]+)\//) ?? [])[1] ?? '');
  return (
    <>
      <TopBar title={p.category || 'Blog'} back />
      <article className="m-article"><h2>{p.title}</h2><div className="prose" dangerouslySetInnerHTML={{ __html: markdown(p.body) }} /></article>
      {linked && <div className="m-list"><ToolRow t={linked} /></div>}
      {related.length > 0 && (<><div className="m-head"><h2>Read next</h2></div><div className="m-list">{related.map((r) => <PostRow key={r.slug} p={r} />)}</div></>)}
    </>
  );
}
