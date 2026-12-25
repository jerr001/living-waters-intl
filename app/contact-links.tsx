import { siteSettings } from '@/lib/site-content';
import { safeContactEmail, safeContactPhone, safeXProfile } from '@/lib/site-settings-validation';
export default async function ContactLinks() {
  const home = (await siteSettings()).homepage || {};
  const email = home.contact_email && safeContactEmail(home.contact_email) ? home.contact_email : 'livingwaters352@gmail.com';
  const phone = home.contact_phone && safeContactPhone(home.contact_phone) ? home.contact_phone : '+234 814 352 9665';
  const xUrl = home.contact_x_url && safeXProfile(home.contact_x_url) ? home.contact_x_url : 'https://x.com/LWIglobal';
  const xHandle = new URL(xUrl).pathname.split('/')[1];
  return <div className="contact-links"><a href={`mailto:${email}`}>{email}</a><a href={`tel:${phone.replace(/[^+0-9]/g, '')}`}>{phone}</a><a href={xUrl} target="_blank" rel="noopener noreferrer">Follow us on X (@{xHandle})</a></div>;
}
