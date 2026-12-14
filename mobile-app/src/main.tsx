import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './app.css';
import { openOutside, setupNative } from './native';
import { applyTheme, useStored, type Theme } from './store';
import { TOOLS } from './data';
import { BottomNav, go } from './ui';
import Home from './screens/Home';
import Tools from './screens/Tools';
import ToolScreen from './screens/ToolScreen';
import Create from './screens/Create';
import { Blog, Blogs } from './screens/Blogs';
import Me from './screens/Me';
import Onboarding from './screens/Onboarding';

const current = () => location.hash.replace(/^#/, '') || '/home';

/** Website links inside tools and blogs open the matching app screen; anything else opens outside. */
function onClick(e: MouseEvent) {
  const a = (e.target as Element).closest('a');
  if (!a || a.download) return;
  const href = a.getAttribute('href') ?? '';
  if (/^https?:\/\//.test(href)) { e.preventDefault(); openOutside(href); return; }
  if (!href.startsWith('/')) return;
  e.preventDefault();
  const [first = '', second = ''] = href.split(/[?#]/)[0].split('/').filter(Boolean);
  if (first === 'blog') go(second ? `/blog/${second}` : '/blogs');
  else if (TOOLS.some((t) => t.slug === second)) go(`/tool/${second}`);
  else if (first === 'account') go('/tool/link-hub');
  else go(first ? `/tools?c=${first}` : '/home');
}

function App() {
  const [route, setRoute] = useState(current);
  const [seen, setSeen] = useStored<boolean>('onboarded', false);
  const [theme] = useStored<Theme>('theme', 'system');
  useEffect(() => {
    const change = () => { setRoute(current()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    document.addEventListener('click', onClick);
    return () => { window.removeEventListener('hashchange', change); document.removeEventListener('click', onClick); };
  }, []);
  useEffect(() => {
    applyTheme(theme);
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const again = () => applyTheme(theme);
    dark.addEventListener('change', again);
    return () => dark.removeEventListener('change', again);
  }, [theme]);
  if (!seen) return <Onboarding done={() => setSeen(true)} />;
  const [path, query = ''] = route.split('?');
  const [, screen = 'home', id = ''] = path.split('/');
  const tab = screen === 'tool' ? 'tools' : screen === 'blog' ? 'blogs' : screen;
  return (
    <>
      <main className="m-screen">
        {screen === 'tools' ? <Tools params={new URLSearchParams(query)} />
          : screen === 'tool' ? <ToolScreen slug={id} />
          : screen === 'create' ? <Create />
          : screen === 'blogs' ? <Blogs />
          : screen === 'blog' ? <Blog key={id} slug={id} />
          : screen === 'me' ? <Me />
          : <Home />}
      </main>
      <BottomNav active={tab} />
    </>
  );
}

setupNative();
createRoot(document.getElementById('root')!).render(<App />);
// Let the opening animation finish, then fade it away.
const splash = document.getElementById('splash');
setTimeout(() => { splash?.classList.add('gone'); setTimeout(() => splash?.remove(), 350); }, 1500);
