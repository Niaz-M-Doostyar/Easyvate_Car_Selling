import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icons';
import { getAboutData } from '@/lib/db';
import { publicAssetUrl } from '@/utils/publicAssetUrl';

const getImageUrl = (path) => publicAssetUrl(path, '/img/clients/client-1.png');

export default async function AboutUs({ params }) {
  const { locale } = await params;
  const messages = (await import(`@/locales/${locale}/common.json`)).default;
  const { about, logos } = await getAboutData(locale);

  const data = about || {
    title: messages.about_title || 'Welcome to Niazai Khpalwak Car Showroom',
    subtitle: messages.about_subtitle || 'Your Trusted Platform for Buying and Selling Vehicles',
    description:
      messages.about_description ||
      'Niazai Khpalwak Car Showroom is a trusted platform for buying and selling high-quality vehicles. We specialize in container imported cars, licensed vehicles, and a wide variety of brands including Toyota, BMW, Mercedes, Lexus, and more.',
    wide_feature:
      messages.wide_feature ||
      'We offer a large selection of cars including container imports, licensed vehicles, luxury cars, and family vehicles from top brands around the world.',
    trust_feature:
      messages.trust_feature ||
      'Our platform connects buyers and sellers in a secure and transparent way, helping customers find the best deals with confidence.',
    professional_feature:
      messages.professional_feature ||
      'We import high-quality vehicles from international markets and ensure they meet customer expectations in terms of performance and reliability.',
    about_us:
      messages.about_us ||
      'Niazai Khpalwak Car Showroom has built a strong reputation for providing reliable vehicles and honest service.',
    experience:
      messages.experience ||
      'With years of experience in the automotive industry, we have served thousands of customers and built long-term relationships with dealers and import partners.',
    choose_trust: messages.choose_trust || 'All vehicles come from verified dealers and trusted suppliers.',
    choose_quality: messages.choose_quality || 'We carefully select vehicles to ensure reliability and performance.',
    choose_process: messages.choose_process || 'Our platform makes buying or selling cars simple and convenient.',
  };

  return (
    <>
      <Header />

      {/* Page Banner */}
      <section className="nk-page-banner">
        <div className="nk-container nk-page-banner-inner">
          <h1>{messages.about || 'About Us'}</h1>
          <nav className="nk-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>
              <Icon name="home" size={14} /> {messages.home || 'Home'}
            </Link>
            <span>/</span>
            <span className="nk-breadcrumb-current">{messages.about || 'About Us'}</span>
          </nav>
        </div>
      </section>

      <main>
        {/* Intro & Feature Cards */}
        <section className="nk-section">
          <div className="nk-container">
            <div className="nk-section-head">
              <span className="nk-eyebrow">{messages.about || 'About Us'}</span>
              <h2 className="nk-section-title">{data.title}</h2>
              <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--gold-deep)', marginBottom: 12 }}>
                {data.subtitle}
              </p>
              <p className="nk-section-desc">{data.description}</p>
            </div>

            <div className="nk-grid-3" style={{ marginBottom: 28 }}>
              <div className="nk-feature-card">
                <div className="nk-icon-badge">
                  <Icon name="car" size={24} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800 }}>
                  {messages.wide_range_of_vehicles || 'Wide Range of Vehicles'}
                </h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: 'var(--muted)' }}>{data.wide_feature}</p>
              </div>

              <div className="nk-feature-card">
                <div className="nk-icon-badge">
                  <Icon name="shield" size={24} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800 }}>
                  {messages.trusted_marketplace || 'Trusted Marketplace'}
                </h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: 'var(--muted)' }}>{data.trust_feature}</p>
              </div>

              <div className="nk-feature-card">
                <div className="nk-icon-badge">
                  <Icon name="globe" size={24} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800 }}>
                  {messages.professional_car_import_services || 'Professional Car Import Services'}
                </h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: 'var(--muted)' }}>{data.professional_feature}</p>
              </div>
            </div>

            <div className="nk-grid-2">
              <div className="nk-card">
                <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>
                  {messages.about_our_marketplace || 'About Our Marketplace'}
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--muted)' }}>{data.about_us}</p>
              </div>
              <div className="nk-card">
                <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>
                  {messages.our_experience || 'Our Experience'}
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--muted)' }}>{data.experience}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Band */}
        <section className="nk-section nk-section-dark">
          <div className="nk-container">
            <div className="nk-grid-3">
              <div className="nk-stat-card">
                <div className="nk-stat-num">300+</div>
                <p style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>
                  {messages.vehicles_available || 'Vehicles Available'}
                </p>
              </div>
              <div className="nk-stat-card">
                <div className="nk-stat-num">1,000+</div>
                <p style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>
                  {messages.cars_sold || 'Cars Sold'}
                </p>
              </div>
              <div className="nk-stat-card">
                <div className="nk-stat-num">900+</div>
                <p style={{ fontSize: 15, fontWeight: 700, color: '#e2e8f0' }}>
                  {messages.happy_clients || 'Happy Clients'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="nk-section nk-section-surface">
          <div className="nk-container">
            <div className="nk-section-head">
              <h2 className="nk-section-title">
                {messages.why_choose_our_car_services || 'Why Choose Our Car Services'}
              </h2>
            </div>

            <div className="nk-grid-3">
              <div className="nk-feature-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon name="check-circle" size={20} style={{ color: 'var(--gold-deep)' }} />
                  <h3 style={{ fontSize: 18, fontWeight: 800 }}>
                    {messages.trusted_dealers || 'Trusted Dealers'}
                  </h3>
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: 'var(--muted)' }}>{data.choose_trust}</p>
              </div>

              <div className="nk-feature-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon name="check-circle" size={20} style={{ color: 'var(--gold-deep)' }} />
                  <h3 style={{ fontSize: 18, fontWeight: 800 }}>
                    {messages.quality_vehicles || 'Quality Vehicles'}
                  </h3>
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: 'var(--muted)' }}>{data.choose_quality}</p>
              </div>

              <div className="nk-feature-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon name="check-circle" size={20} style={{ color: 'var(--gold-deep)' }} />
                  <h3 style={{ fontSize: 18, fontWeight: 800 }}>
                    {messages.easy_buying_process || 'Easy Buying Process'}
                  </h3>
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: 'var(--muted)' }}>{data.choose_process}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Partners / Clients */}
        <section className="nk-section">
          <div className="nk-container">
            <div className="nk-section-head">
              <span className="nk-eyebrow">{messages.partner || 'Partner'}</span>
              <h2 className="nk-section-title">{messages.our_clients || 'Our Clients'}</h2>
            </div>

            <div className="nk-grid-4">
              {logos && logos.length > 0
                ? logos.map((logo) => (
                    <div key={logo.id} className="nk-client-logo">
                      <img src={getImageUrl(logo.path)} alt={logo.filename || 'Partner'} loading="lazy" />
                    </div>
                  ))
                : [1, 2, 3, 4, 5, 6, 7, 2].map((num, idx) => (
                    <div key={idx} className="nk-client-logo">
                      <img src={`/img/clients/client-${num}.png`} alt="" loading="lazy" />
                    </div>
                  ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
