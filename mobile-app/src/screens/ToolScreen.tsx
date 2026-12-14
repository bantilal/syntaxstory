import { useEffect } from 'react';
import Icon from '@/components/ui/Icon';
import Runner from '../runner';
import { tool } from '../data';
import { addRecent, useStored } from '../store';
import { TopBar } from '../ui';

export default function ToolScreen({ slug }: { slug: string }) {
  const t = tool(slug);
  const [favs, setFavs] = useStored<string[]>('favourites', []);
  useEffect(() => { if (t) addRecent(t.slug); }, [t]);
  if (!t) return (<><TopBar title="Not found" back /><p className="m-empty">This tool is not in the app.</p></>);
  const on = favs.includes(t.slug);
  return (
    <>
      <TopBar title={t.name} sub={t.promise} back action={
        <button type="button" className="m-round" aria-pressed={on} aria-label={on ? 'Remove from favourites' : 'Add to favourites'} onClick={() => setFavs(on ? favs.filter((s) => s !== t.slug) : [t.slug, ...favs])}><Icon name="star" /></button>} />
      <div className="m-tool"><Runner key={t.slug} toolKey={t.key} /></div>
    </>
  );
}
