'use client';
// Lets a visitor change the choice later; placed on the Privacy Policy page.
export default function ConsentLink({ className = 'btn sm' }: { className?: string }) { return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('consent-open'))}>Change cookie choices</button>; }
