import Link from 'next/link';
import Icon from './Icon';
import JsonLd from './JsonLd';
import { breadcrumbSchema } from '@/lib/schema';

export default function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="crumbs">
        {items.map((it, i) => (
          <li key={it.path}>
            {i > 0 && <Icon name="right" size={12} />}
            {i === items.length - 1 ? <span aria-current="page">{it.name}</span> : <Link href={it.path}>{it.name}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbSchema(items)} />
    </nav>
  );
}
