import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icons';
import { getContactData } from '@/lib/db';

export default async function Contact({ params }) {
  const { locale } = await params;
  const messages = (await import(`@/locales/${locale}/common.json`)).default;
  const contacts = await getContactData(locale);

  const firstContact = contacts.length > 0 ? contacts[0] : null;
  const weekdayHours = firstContact?.weekdays || '08:00 am to 05:00 pm';
  const fridayHours = firstContact?.friday || '08:00 am to 12:00 pm';

  return (
    <>
      <Header />

      <section className="nk-page-banner">
        <div className="nk-container nk-page-banner-inner">
          <h1>{messages.contact || 'Contact Us'}</h1>
          <nav className="nk-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>
              <Icon name="home" size={14} /> {messages.home || 'Home'}
            </Link>
            <span>/</span>
            <span className="nk-breadcrumb-current">{messages.contact || 'Contact Us'}</span>
          </nav>
        </div>
      </section>

      <main className="nk-section">
        <div className="nk-container" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          <div className="nk-grid-2" style={{ alignItems: 'stretch' }}>
            <div className="nk-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 24 }}>
              <div>
                <span className="nk-eyebrow">{messages.contact || 'Contact Us'}</span>
                <h2 className="nk-section-title" style={{ marginBottom: 14 }}>
                  {messages.lets_work_together || 'Let’s Work Together'}
                </h2>
                <p className="nk-section-desc">
                  {messages.contact_description ||
                    'To make requests for further information, contact us via our social channels.'}
                </p>
              </div>

              <div className="nk-spec-rows">
                <div className="nk-spec-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="clock" size={16} style={{ color: 'var(--gold-deep)' }} />
                    {messages.weekdays || 'Weekdays'}
                  </span>
                  <span>{weekdayHours}</span>
                </div>
                <div className="nk-spec-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="clock" size={16} style={{ color: 'var(--gold-deep)' }} />
                    {messages.friday || 'Friday'}
                  </span>
                  <span>{fridayHours}</span>
                </div>
              </div>
            </div>

            <div className="nk-card" style={{ padding: 10, background: '#ffffff', backdropFilter: 'none', WebkitBackdropFilter: 'none', minWidth: 0 }}>
              <iframe
                title="Google Map – Niazai Khpalwak Car Showroom"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3397.838162489427!2d65.75756717507305!3d31.61089404266507!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ed6714673b75161%3A0x9fe8375ec0afc643!2sNiazai%20khpalwak%20Car%20showroom!5e0!3m2!1sen!2s!4v1774637541607!5m2!1sen!2s"
                width="100%"
                height="400"
                style={{ border: 0, borderRadius: 16, display: 'block' }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {contacts.length > 0 ? (
            <div className="nk-grid-3">
              {contacts.map((contact) => (
                <div key={contact.id} className="nk-feature-card">
                  <div className="nk-icon-badge">
                    <Icon name="map-pin" size={22} />
                  </div>
                  <h3 style={{ fontSize: 19, fontWeight: 800 }}>
                    {contact.branchName || messages.showroom || 'Showroom'}
                  </h3>
                  <p style={{ fontSize: 14.5, lineHeight: 1.7, color: 'var(--muted)' }}>
                    {contact.address || messages.address_not_available || 'Address not available'}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}
                      >
                        <Icon name="mail" size={15} style={{ color: 'var(--gold-deep)' }} />
                        <span>{contact.email}</span>
                      </a>
                    )}
                    {contact.phone && (
                      <a
                        href={`tel:${contact.phone}`}
                        dir="ltr"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}
                      >
                        <Icon name="phone" size={15} style={{ color: 'var(--gold-deep)' }} />
                        <span>{contact.phone}</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="nk-card" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ color: 'var(--muted)', fontWeight: 700 }}>
                {messages.no_contact_info || 'No contact information available at the moment.'}
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
