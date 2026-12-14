import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { TOOLS } from '../data';
import { Logo } from '../ui';

const STEPS = [
  { title: `${TOOLS.length} tools in one box`, text: 'Photos, PDFs, QR codes and calculators. No clutter, no sign-up.', icons: ['image', 'file', 'rupee', 'qr'], tone: 'violet' },
  { title: 'Private by design', text: 'Your photos and files are worked on inside your phone.', icons: ['shield', 'check'], tone: 'green' },
  { title: 'One QR for anything', text: 'WhatsApp, Wi-Fi, location or a printed poster.', icons: ['qr', 'phone', 'wifi', 'pin'], tone: 'amber' },
];

export default function Onboarding({ done }: { done: () => void }) {
  const [i, setI] = useState(0);
  const s = STEPS[i], last = i === STEPS.length - 1;
  return (
    <div className="m-intro">
      <button type="button" className="m-skip" onClick={done}>Skip</button>
      <div className={`m-art t-${s.tone}`}>
        <Logo size={96} />
        {s.icons.map((n, k) => <span key={n} className={`m-float f${k}`}><Icon name={n} size={28} /></span>)}
      </div>
      <h1>{s.title}</h1>
      <p>{s.text}</p>
      <div className="m-dots" aria-label={`Step ${i + 1} of ${STEPS.length}`}>{STEPS.map((x, k) => <span key={x.title} className={k === i ? 'on' : ''} />)}</div>
      <button type="button" className="m-primary" onClick={() => (last ? done() : setI(i + 1))}>{last ? 'Get started' : 'Next'}</button>
    </div>
  );
}
