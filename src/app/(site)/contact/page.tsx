import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import ContactForm from '@/components/site/ContactForm';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: 'Contact us', description: `Report a tool error or send a question to ${s.site_name}.`, path: '/contact/', siteName: s.site_name });
}
export default async function Contact() {
  const s = await getSettings();
  return (
    <main id="main" className="container narrow">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact/' }]} />
      <h1>Contact us</h1>
      <ContactForm />
      <a className="row section" href={`mailto:${s.contact_email}`}><span className="iconwell"><Icon name="mail" /></span><span className="grow">{s.contact_email}<small>For tool errors, include the page link</small></span></a>
    </main>
  );
}
