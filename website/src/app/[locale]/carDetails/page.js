'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icons';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { fetchCached } from '@/lib/clientCache';

const getImageUrl = (path) => publicAssetUrl(path, '/img/cars/details/cd-1.jpg');

export default function CarDetailsPage() {
  const { t } = useTranslation('common');
  const params = useParams();
  const locale = params?.locale || 'en';
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchCached(`/api/vehicles/${id}?locale=${locale}`, 60_000)
      .then((data) => {
        if (!active) return;
        setVehicle(data?.vehicle || null);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, locale]);

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxSrc(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxSrc]);

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${vehicle?.manufacturer} ${vehicle?.model}`, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="nk-section">
          <div className="nk-container">
            <div className="nk-details-grid">
              <div>
                <div className="nk-skeleton" style={{ aspectRatio: '16 / 10', borderRadius: 22, marginBottom: 20 }} />
                <div className="nk-skeleton" style={{ height: 260, borderRadius: 22 }} />
              </div>
              <div className="nk-skeleton" style={{ height: 520, borderRadius: 22 }} />
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!vehicle) {
    return (
      <>
        <Header />
        <main className="nk-section">
          <div className="nk-container">
            <div className="nk-card" style={{ textAlign: 'center', padding: 56 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>
                {t('vehicle_not_found') || 'Vehicle not found.'}
              </h2>
              <Link href={`/${locale}/car`} className="nk-btn nk-btn-gold">
                <Icon name="arrow-left" size={16} />
                <span>{t('back_to_listing') || 'Back to listing'}</span>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const images = vehicle.images || [];
  const fullTitle = `${vehicle.manufacturer || ''} ${vehicle.model || ''} ${vehicle.year || ''}`.trim();
  const formattedPrice = vehicle.sellingPrice
    ? formatCurrency(vehicle.sellingPrice, vehicle.sellingPriceCurrency || vehicle.baseCurrency)
    : 'N/A';

  const specs = [
    { label: t('make_label') || 'Make', value: vehicle.manufacturer },
    { label: t('model_label') || 'Model', value: vehicle.model },
    { label: t('registration_date_label') || 'Year', value: vehicle.year },
    { label: t('mileage_label') || 'Mileage', value: vehicle.mileage ? `${Number(vehicle.mileage).toLocaleString()} km` : null },
    { label: t('horsepower_label') || 'Engine', value: vehicle.engineType },
    { label: t('fuel_type_label') || 'Fuel Type', value: vehicle.fuelType },
    { label: t('transmission_label') || 'Transmission', value: vehicle.transmission },
    { label: t('steering_label') || 'Steering', value: vehicle.steering },
    { label: t('chassis_number_label') || 'Chassis Number', value: vehicle.chassisNumber },
    { label: t('engine_number_label') || 'Engine Number', value: vehicle.engineNumber },
    { label: t('body_status_label') || 'Body Status', value: vehicle.monolithicCut },
    { label: t('stock_status_label') || 'Stock Status', value: vehicle.status },
  ];

  return (
    <>
      <Header />

      {/* Page Banner */}
      <section className="nk-page-banner">
        <div className="nk-container nk-page-banner-inner">
          <h1>{fullTitle}</h1>
          <nav className="nk-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>
              <Icon name="home" size={14} /> {t('home')}
            </Link>
            <span>/</span>
            <Link href={`/${locale}/car`}>{t('car_listing') || 'Car Listing'}</Link>
            <span>/</span>
            <span className="nk-breadcrumb-current">
              {vehicle.manufacturer} {vehicle.model}
            </span>
          </nav>
        </div>
      </section>

      <main className="nk-section">
        <div className="nk-container">
          <div className="nk-details-grid">
            {/* Left: Gallery & Tabs */}
            <div>
              <div className="nk-details-gallery">
                <div className="nk-details-main-photo">
                  {images.length > 0 ? (
                    <Swiper
                      modules={[Navigation, Pagination, Thumbs]}
                      navigation
                      pagination={{ clickable: true }}
                      thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                      spaceBetween={0}
                      slidesPerView={1}
                      className="nk-swiper"
                    >
                      {images.map((img, idx) => {
                        const src = getImageUrl(img.path);
                        return (
                          <SwiperSlide key={idx}>
                            <img
                              src={src}
                              alt={`${fullTitle} — ${idx + 1}`}
                              onClick={() => setLightboxSrc(src)}
                            />
                            <button
                              type="button"
                              className="nk-zoom-hint"
                              aria-label="Zoom image"
                              onClick={() => setLightboxSrc(src)}
                            >
                              <Icon name="expand" size={17} />
                            </button>
                          </SwiperSlide>
                        );
                      })}
                    </Swiper>
                  ) : (
                    <img
                      src="/img/cars/details/cd-1.jpg"
                      alt={fullTitle}
                      onClick={() => setLightboxSrc('/img/cars/details/cd-1.jpg')}
                    />
                  )}
                </div>

                {images.length > 1 && (
                  <div className="nk-thumbs-strip">
                    <Swiper
                      onSwiper={setThumbsSwiper}
                      modules={[Navigation, Thumbs]}
                      spaceBetween={10}
                      slidesPerView={4}
                      watchSlidesProgress
                      breakpoints={{
                        0: { slidesPerView: 3 },
                        600: { slidesPerView: 4 },
                        900: { slidesPerView: 5 },
                      }}
                    >
                      {images.map((img, idx) => (
                        <SwiperSlide key={idx}>
                          <img src={getImageUrl(img.path)} alt="" loading="lazy" />
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  </div>
                )}
              </div>

              {/* Pure React Tabs */}
              <div className="nk-card">
                <div className="nk-tabs-bar" role="tablist">
                  {[
                    { key: 'overview', label: t('vehicle_overview') || 'Vehicle Overview' },
                    { key: 'features', label: t('features_options') || 'Features & Options' },
                    { key: 'location', label: t('vehicle_location') || 'Vehicle Location' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.key}
                      className={`nk-tab-btn ${activeTab === tab.key ? 'is-active' : ''}`}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'overview' && (
                  <div>
                    <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 10 }}>
                      {t('general_information') || 'General Information'}
                    </h3>
                    <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--muted)' }}>
                      {t('car_description') || 'No description available.'}
                    </p>

                    <div className="nk-feature-cols">
                      <div className="nk-feature-box">
                        <h5>{t('interior_features') || 'Interior Features'}</h5>
                        <ul className="nk-feature-list">
                          <li><Icon name="check-circle" size={15} /> {t('air_conditioning') || 'Air Conditioning'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('bluetooth_connectivity') || 'Bluetooth'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('power_windows') || 'Power Windows'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('central_locking_system') || 'Central Locking'}</li>
                        </ul>
                      </div>

                      <div className="nk-feature-box">
                        <h5>{t('safety_features') || 'Safety Features'}</h5>
                        <ul className="nk-feature-list">
                          <li><Icon name="check-circle" size={15} /> {t('abs') || 'ABS'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('airbags') || 'Airbags'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('parking_sensors') || 'Parking Sensors'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('rear_camera') || 'Rear Camera'}</li>
                        </ul>
                      </div>

                      <div className="nk-feature-box">
                        <h5>{t('exterior_features') || 'Exterior Features'}</h5>
                        <ul className="nk-feature-list">
                          <li><Icon name="check-circle" size={15} /> {t('alloy_wheels') || 'Alloy Wheels'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('led_headlights') || 'LED Headlights'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('electric_side_mirrors') || 'Electric Mirrors'}</li>
                          <li><Icon name="check-circle" size={15} /> {t('fog_lights') || 'Fog Lights'}</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'features' && (
                  <div className="nk-grid-2">
                    {[
                      [t('interior') || 'Interior', t('air_conditioning') || 'Air Conditioning'],
                      [t('entertainment') || 'Entertainment', t('bluetooth_connectivity') || 'Bluetooth Connectivity'],
                      [t('safety') || 'Safety', t('airbags') || 'Airbags'],
                      [t('braking_system') || 'Braking System', t('abs') || 'ABS'],
                      [t('parking') || 'Parking', t('rear_camera') || 'Rear Camera'],
                      [t('sensors') || 'Sensors', t('parking_sensors') || 'Parking Sensors'],
                      [t('convenience') || 'Convenience', t('keyless_entry') || 'Keyless Entry'],
                      [t('locks') || 'Locks', t('central_locking') || 'Central Locking'],
                      [t('exterior') || 'Exterior', t('alloy_wheels') || 'Alloy Wheels'],
                      [t('lighting') || 'Lighting', t('led_headlights') || 'LED Headlights'],
                    ].map(([label, val], idx) => (
                      <div key={idx} className="nk-spec-row" style={{ paddingInline: 12, background: 'var(--bg)', borderRadius: 10, borderBottom: 'none' }}>
                        <span>{label}</span>
                        <span>{val}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'location' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--muted)' }}>
                      {t('vehicle_location_text')}
                    </p>
                    <div className="nk-spec-rows">
                      <div className="nk-spec-row">
                        <span>{t('dealer_label') || 'Dealer'}</span>
                        <span>{t('dealer_name') || 'Niazi Khpalwak Car Showroom'}</span>
                      </div>
                      <div className="nk-spec-row">
                        <span>{t('location_label') || 'Location'}</span>
                        <span>{t('location_address') || 'Kandahar, Afghanistan'}</span>
                      </div>
                      <div className="nk-spec-row">
                        <span>{t('working_hours_label') || 'Working Hours'}</span>
                        <span>{t('working_hours') || '08:00 AM – 05:00 PM'}</span>
                      </div>
                      <div className="nk-spec-row">
                        <span>{t('friday_label') || 'Friday'}</span>
                        <span>{t('friday_hours') || '08:00 AM – 12:00 PM'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Sticky Spec & Price Sidebar */}
            <aside className="nk-spec-sidebar">
              <div className="nk-card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="nk-price-banner">
                  <span>{t('price_label') || 'Price'}</span>
                  <strong dir="ltr">{formattedPrice}</strong>
                </div>

                <div className="nk-spec-rows">
                  {specs.map((spec, idx) => (
                    <div key={idx} className="nk-spec-row">
                      <span>{spec.label}</span>
                      <span>{spec.value || '—'}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Link href={`/${locale}/contact`} className="nk-btn nk-btn-gold" style={{ width: '100%' }}>
                    <Icon name="phone" size={16} />
                    <span>{t('contact_dealer') || 'Contact Dealer'}</span>
                  </Link>
                  <button
                    type="button"
                    className="nk-btn nk-btn-ghost"
                    style={{ width: '100%' }}
                    onClick={handleShare}
                  >
                    <Icon name="share" size={16} />
                    <span>{copied ? 'Link Copied!' : 'Share Vehicle'}</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {lightboxSrc && (
        <div
          className="nk-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            className="nk-lightbox-close"
            aria-label="Close lightbox"
            onClick={() => setLightboxSrc(null)}
          >
            <Icon name="x" size={22} />
          </button>
          <img src={lightboxSrc} alt={fullTitle} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <Footer />
    </>
  );
}
