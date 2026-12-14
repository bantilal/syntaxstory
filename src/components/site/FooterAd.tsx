'use client';
// The footer ad stays off the account area, where signed-out visitors see only a sign-in form.
import { usePathname } from 'next/navigation';

export default function FooterAd({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith('/account') ? null : <>{children}</>;
}
