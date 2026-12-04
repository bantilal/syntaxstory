import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import Topbar from '@/components/admin/Topbar';
import ToolEditor from '@/components/admin/ToolEditor';
import { allTools, COMPONENT_KEYS, STATUS_LABEL } from '@/collections/admin';
import { getFaqs, toolPath } from '@/collections/queries';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ago } from '@/lib/format';
import { SITE_URL } from '@/lib/seo';
import { restoreVersion } from '../../../actions';

export default async function EditTool({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('content');
  const raw = (await params).id, id = raw === 'new' ? 0 : Number(raw);
  if (!Number.isInteger(id)) notFound();
  const tools = await allTools();
  const tool = id ? tools.find((t) => t.id === id) : undefined;
  if (raw !== 'new' && !tool) notFound();
  const [categories, faqs, presets, versions] = await Promise.all([
    q('select id, name, slug from categories order by sort_order, id'), id ? getFaqs('tool', id) : [],
    q('select name, width, height, max_kb from presets where tool_id=$1 order by id', [id]),
    q("select id, version, created_at from versions where kind='tool' and ref_id=$1 order by id desc limit 15", [id]),
  ]);
  // datetime-local value in India time
  const schedule = tool?.publish_at ? new Date(new Date(tool.publish_at).getTime() + 19800000).toISOString().slice(0, 16) : '';
  return (
    <>
      <Topbar title={tool ? 'Edit tool' : 'New tool'} sub="Content, SEO, FAQ and presets in one place">
        {tool?.status === 'live' && <Link className="btn" href={toolPath(tool)}><Icon name="eye" /> Preview</Link>}
      </Topbar>
      <ToolEditor key={`${tool?.id ?? 'new'}-${tool?.version}`} tool={tool ? { ...tool } : { status: 'draft' }} categories={categories as any} siblings={tools.filter((t) => t.id !== id && t.status === 'live').map((t) => ({ slug: t.slug, name: t.name }))}
        faqs={faqs.map((f) => ({ question: f.question, answer: f.answer }))} presets={presets as any} componentKeys={COMPONENT_KEYS} schedule={schedule}
        statusLabel={STATUS_LABEL[tool?.status ?? 'draft']} host={new URL(SITE_URL).host}
        versions={
          <section className="card section">
            <h3>Versions</h3>
            {versions.map((v) => <form key={v.id} action={restoreVersion} className="toggle-row"><input type="hidden" name="version_id" value={v.id} /><span>Version {v.version} <span className="small muted">{ago(v.created_at)}</span></span><button className="btn sm">Restore text</button></form>)}
            {!versions.length && <p className="muted">No saved versions yet.</p>}
          </section>
        } />
    </>
  );
}
