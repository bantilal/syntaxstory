'use client';
// Lets a visitor change the choice later; placed on the Privacy Policy page.
export default function ConsentLink() { return <button type="button" className="btn sm" onClick={() => window.dispatchEvent(new Event('consent-open'))}>Change cookie choices</button>; }
