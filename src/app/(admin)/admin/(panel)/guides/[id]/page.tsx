import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import Topbar from '@/components/admin/Topbar';
import PostEditor from '@/components/admin/PostEditor';
import { allPosts, allTools, STATUS_LABEL } from '@/collections/admin';
import { getFaqs } from '@/collections/queries';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ago } from '@/lib/format';
import { restoreVersion } from '../../../actions';

export default async function EditGuide({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('content');
  const raw = (await params).id, id = raw === 'new' ? 0 : Number(raw);
  const post = id ? (await allPosts()).find((p) => p.id === id) : undefined;
  if (raw !== 'new' && !post) notFound();
  const [tools, cats, faqs, versions] = await Promise.all([
    allTools(), q('select name from categories order by sort_order, id'), id ? getFaqs('post', id) : [],
    q("select id, version, created_at from versions where kind='post' and ref_id=$1 order by id desc limit 10", [id || 0]),
  ]);
  const schedule = post?.publish_at ? new Date(new Date(post.publish_at).getTime() + 19800000).toISOString().slice(0, 16) : '';
  return (
    <>
      <Topbar title="Guides / Blog" sub={post ? 'Edit guide' : 'New guide'}>{post?.status === 'live' && <Link className="btn" href={`/blog/${post.slug}/`}><Icon name="eye" /> Preview</Link>}</Topbar>
      <PostEditor key={`${post?.id ?? 'new'}-${post?.version}`} post={post ? { ...post } : { status: 'draft' }} tools={tools.map((t) => ({ id: t.id, name: t.name }))} categories={cats.map((c) => c.name)}
        faqs={faqs.map((f) => ({ question: f.question, answer: f.answer }))} schedule={schedule} statusLabel={STATUS_LABEL[post?.status ?? 'draft']} />
      {versions.length > 0 && (
        <section className="card section"><h3>Versions</h3>
          {versions.map((v) => <form key={v.id} action={restoreVersion} className="toggle-row"><input type="hidden" name="version_id" value={v.id} /><span>Version {v.version} <span className="small muted">{ago(v.created_at)}</span></span><button className="btn sm">Restore text</button></form>)}
        </section>
      )}
    </>
  );
}
