import Icon from '../ui/Icon';
import JsonLd from '../ui/JsonLd';
import { faqSchema } from '@/lib/schema';

export default function FAQ({ items, title = 'Frequently asked questions' }: { items: { question: string; answer: string }[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section className="section faq">
      <h2>{title}</h2>
      {items.map((f, i) => (
        <details key={f.question} open={i === 0}>
          <summary><h3 style={{ margin: 0, fontSize: 13.5 }}>{f.question}</h3><Icon name="down" size={16} /></summary>
          <p>{f.answer}</p>
        </details>
      ))}
      <JsonLd data={faqSchema(items)} />
    </section>
  );
}
