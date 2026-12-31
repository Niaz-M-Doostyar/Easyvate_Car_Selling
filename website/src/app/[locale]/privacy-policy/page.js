import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icons';

export default async function PrivacyPolicy({ params }) {
  const { locale } = await params;
  const messages = (await import(`@/locales/${locale}/common.json`)).default;

  const content = {
    title: messages.privacy_title || 'Privacy Policy',
    lastUpdated: messages.privacy_last_updated || 'Last updated: April 7, 2026',
    intro:
      messages.privacy_intro ||
      'At Niazai Khpalwak Car Showroom, we respect your privacy and are committed to protecting your personal data.',
    sections: [
      {
        title: messages.privacy_section1_title || 'Information We Collect',
        text:
          messages.privacy_section1_text ||
          'We may collect personal information such as your name, email address, phone number, and any other details you voluntarily provide when contacting us or making an inquiry.',
      },
      {
        title: messages.privacy_section2_title || 'How We Use Your Information',
        text:
          messages.privacy_section2_text ||
          'We use your information to respond to your inquiries, provide our services, process transactions, and improve our website. We do not sell your personal data to third parties.',
      },
      {
        title: messages.privacy_section3_title || 'Cookies and Tracking',
        text:
          messages.privacy_section3_text ||
          'Our website may use cookies to enhance user experience. You can choose to disable cookies through your browser settings.',
      },
      {
        title: messages.privacy_section5_title || 'Data Security',
        text:
          messages.privacy_section5_text ||
          'We implement reasonable security measures to protect your personal information.',
      },
      {
        title: messages.privacy_section6_title || 'Your Rights',
        text:
          messages.privacy_section6_text ||
          'You have the right to access, correct, or delete your personal data. If you have any questions, please contact us.',
      },
      {
        title: messages.privacy_section7_title || 'Contact Us',
        text:
          messages.privacy_section7_text ||
          'If you have any questions about this Privacy Policy, please contact us at info@niazikhpalwak.com or call +93 700 000 000.',
      },
    ],
  };

  return (
    <>
      <Header />

      <section className="nk-page-banner">
        <div className="nk-container nk-page-banner-inner">
          <h1>{content.title}</h1>
          <nav className="nk-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>
              <Icon name="home" size={14} /> {messages.home || 'Home'}
            </Link>
            <span>/</span>
            <span className="nk-breadcrumb-current">{content.title}</span>
          </nav>
        </div>
      </section>

      <main className="nk-section">
        <div className="nk-container" style={{ maxWidth: 860 }}>
          <article className="nk-card" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <span className="nk-eyebrow" style={{ alignSelf: 'flex-start', marginBottom: 0 }}>
              {content.lastUpdated}
            </span>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--ink)' }}>{content.intro}</p>

            {content.sections.map((section, idx) => (
              <section key={idx} style={{ paddingTop: 16, borderTop: '1px solid var(--line)' }}>
                <h2 style={{ fontSize: 19, fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>
                  {section.title}
                </h2>
                <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--muted)' }}>{section.text}</p>
              </section>
            ))}
          </article>
        </div>
      </main>

      <Footer />
    </>
  );
}
