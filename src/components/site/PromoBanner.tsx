// The small NumSkillz banner at the bottom of every public link page. It is not a block, so the page
// owner cannot remove or restyle it. The editor shows the same banner (not clickable) in its preview.
import Link from 'next/link';
import Icon from '../ui/Icon';

export default function PromoBanner({ preview = false }: { preview?: boolean }) {
  const inner = (
    <>
      <span className="logo-mark" aria-hidden="true"><Icon name="layers" size={16} /></span>
      <span><b>NumSkillz Tools</b><small>Free QR, PDF, photo and money tools</small></span>
      <Icon name="right" size={16} />
    </>
  );
  return preview ? <div className="hub-promo">{inner}</div> : <Link className="hub-promo" href="/">{inner}</Link>;
}
