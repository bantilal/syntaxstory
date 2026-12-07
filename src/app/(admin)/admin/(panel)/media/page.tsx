import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import Topbar from '@/components/admin/Topbar';
import MediaUpload from '@/components/admin/MediaUpload';
import { Confirm } from '@/components/admin/Forms';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { kb } from '@/lib/format';
import { saveMedia } from '../../actions';

export default async function Media({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  await requireUser('content');
  const f = (await searchParams).f;
  const all = await q(`select m.id, m.name, m.size, m.alt_text,
    exists(select 1 from posts p where position('(/media/' || m.id || '/)' in p.body) > 0)
    or exists(select 1 from tools t where position('(/media/' || m.id || '/)' in t.guide_body) > 0) as used
    from media m order by m.id desc`);
  const missing = all.filter((m) => !m.alt_text), unused = all.filter((m) => !m.used);
  const list = f === 'alt' ? missing : f === 'unused' ? unused : all;
  return (
    <>
      <Topbar title="Media library" sub={`${all.length} images · alt text required`} />
      <MediaUpload />
      <div className="chips section">
        <Link className="chip" href="/admin/media/" aria-current={!f ? 'page' : undefined}>All {all.length}</Link>
        <Link className="chip" href="/admin/media/?f=alt" aria-current={f === 'alt' ? 'page' : undefined}>Missing alt {missing.length}</Link>
        <Link className="chip" href="/admin/media/?f=unused" aria-current={f === 'unused' ? 'page' : undefined}>Unused {unused.length}</Link>
      </div>
      <div className="media-grid section">
        {list.map((m) => (
          <form key={m.id} action={saveMedia} className="card">
            <img src={`/media/${m.id}/`} alt={m.alt_text || m.name} loading="lazy" />
            <b className="small">{m.name}</b>
            <div className="kv small"><span className="muted">{kb(m.size)}</span><span><Badge tone={m.alt_text ? 'ok' : 'warn'}>{m.alt_text ? 'Alt ok' : 'No alt'}</Badge></span></div>
            <input type="hidden" name="id" value={m.id} />
            <input className="input sm-input" name="alt" defaultValue={m.alt_text} placeholder="Alt text" aria-label="Alt text" />
            <code className="small muted">![alt](/media/{m.id}/)</code>
            <div className="actions"><button className="btn sm">Save</button><button type="reset" className="btn sm">Cancel</button><Confirm className="btn sm danger" name="op" value="delete" message="Delete this image permanently?">Delete</Confirm></div>
          </form>
        ))}
      </div>
      {!list.length && <div className="well empty section">No images here yet.</div>}
    </>
  );
}
