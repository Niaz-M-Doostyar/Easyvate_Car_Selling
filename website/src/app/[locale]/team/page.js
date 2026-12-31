import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icons';
import { getTeamData } from '@/lib/db';
import { publicAssetUrl } from '@/utils/publicAssetUrl';

const normalizeUrl = (url) => {
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
};

const getImageUrl = (path) => publicAssetUrl(path, '/img/about/team-1.jpg');

export default async function TeamPage({ params }) {
  const { locale } = await params;
  const messages = (await import(`@/locales/${locale}/common.json`)).default;
  const teamMembers = await getTeamData(locale);

  return (
    <>
      <Header />

      <section className="nk-page-banner">
        <div className="nk-container nk-page-banner-inner">
          <h1>{messages.team || 'Our Team'}</h1>
          <nav className="nk-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>
              <Icon name="home" size={14} /> {messages.home || 'Home'}
            </Link>
            <span>/</span>
            <span className="nk-breadcrumb-current">{messages.team || 'Our Team'}</span>
          </nav>
        </div>
      </section>

      <main className="nk-section">
        <div className="nk-container">
          <div className="nk-section-head">
            <span className="nk-eyebrow">{messages.meet_out_experts || 'Meet Our Experts'}</span>
            <h2 className="nk-section-title">
              {messages.dedicated_team_of_professionals || 'Dedicated Team of Professionals'}
            </h2>
            <p className="nk-section-desc">
              {messages.team_description ||
                'Our experienced team is here to help you find the perfect vehicle and ensure a smooth experience.'}
            </p>
          </div>

          {teamMembers.length > 0 ? (
            <div className="nk-grid-4">
              {teamMembers.map((member) => (
                <article key={member.id} className="nk-team-card">
                  <div className="nk-team-photo">
                    <img src={getImageUrl(member.image)} alt={member.name} loading="lazy" />
                  </div>
                  <div className="nk-team-info">
                    <h3 style={{ fontSize: 17.5, fontWeight: 800, color: 'var(--ink)' }}>{member.name}</h3>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-deep)' }}>
                      {member.position}
                    </span>
                    {member.description && (
                      <p style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--muted)', marginTop: 6 }}>
                        {member.description}
                      </p>
                    )}
                    <div className="nk-team-socials">
                      {member.facebook && (
                        <a href={normalizeUrl(member.facebook)} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                          <Icon name="facebook" size={15} />
                        </a>
                      )}
                      {member.x && (
                        <a href={normalizeUrl(member.x)} target="_blank" rel="noopener noreferrer" aria-label="X">
                          <Icon name="x-social" size={14} />
                        </a>
                      )}
                      {member.instagram && (
                        <a href={normalizeUrl(member.instagram)} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                          <Icon name="instagram" size={15} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="nk-card" style={{ textAlign: 'center', padding: 48 }}>
              <p style={{ color: 'var(--muted)', fontWeight: 700 }}>
                {messages.no_team_members || 'No team members available at the moment.'}
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
