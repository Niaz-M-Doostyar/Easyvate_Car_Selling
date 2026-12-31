'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs } from 'swiper/modules';
import { Icon } from '@/components/Icons';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { fetchCached } from '@/lib/clientCache';

const getImageUrl = (path) => publicAssetUrl(path, '/img/cars/details/cd-1.jpg');

export default function VehicleDetailModal({ vehicle: initialVehicle, locale, onClose, onContact }) {
  const { t } = useTranslation('common');
  const [vehicle, setVehicle] = useState(initialVehicle);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setVehicle(initialVehicle);
    setActiveTab('overview');
    setThumbsSwiper(null);
    if (!initialVehicle?.id) return;

    let active = true;
    fetchCached(`/api/vehicles/${initialVehicle.id}?locale=${locale}`, 60_000)
      .then((data) => {
        if (active && data?.vehicle) setVehicle(data.vehicle);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialVehicle, locale]);

  useEffect(() => {
    if (!initialVehicle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (lightboxSrc) setLightboxSrc(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [initialVehicle, lightboxSrc, onClose]);

  if (!vehicle) return null;

  const rawImages = vehicle.images || vehicle.allImages || [];
  const images = rawImages
    .map((img) => (typeof img === 'string' ? img : img?.path))
    .filter(Boolean);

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
    { label: t('body_status_label') || 'Body Status', value: vehicle.monolithicCut },
    { label: t('stock_status_label') || 'Stock Status', value: vehicle.status },
  ];

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/${locale}/carDetails?id=${vehicle.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: fullTitle, url: shareUrl });
        return;
      } catch {
        // fallback
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <div className="nk-modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
        <div className="nk-modal-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="nk-modal-head">
            <div>
              <span className="nk-eyebrow" style={{ marginBottom: 4 }}>
                <span className="nk-eyebrow-dot" />
                {vehicle.category || t('vehicle') || 'Verified Vehicle'}
              </span>
              <h2 style={{ fontSize: 'clamp(22px, 2.6vw, 30px)', fontWeight: 700, color: 'var(--ink)' }}>
                {fullTitle}
              </h2>
            </div>
            <button type="button" className="nk-modal-close" aria-label="Close" onClick={onClose}>
              <Icon name="x" size={19} />
            </button>
          </div>

          <div className="nk-details-grid">
            {/* Gallery + Tabs */}
            <div className="nk-modal-gallery">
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
                    {images.map((path, idx) => {
                      const src = getImageUrl(path);
                      return (
                        <SwiperSlide key={idx}>
                          <img src={src} alt={`${fullTitle} ${idx + 1}`} onClick={() => setLightboxSrc(src)} />
                        </SwiperSlide>
                      );
                    })}
                  </Swiper>
                ) : (
                  <img src="/img/cars/details/cd-1.jpg" alt={fullTitle} />
                )}
              </div>

              {images.length > 1 && (
                <div className="nk-thumbs-strip">
                  <Swiper
                    onSwiper={setThumbsSwiper}
                    modules={[Thumbs]}
                    spaceBetween={8}
                    slidesPerView={4}
                    watchSlidesProgress
                  >
                    {images.map((path, idx) => (
                      <SwiperSlide key={idx}>
                        <img src={getImageUrl(path)} alt="" loading="lazy" />
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              )}

              <div style={{ marginTop: 22 }}>
                <div className="nk-tabs-bar" role="tablist">
                  {[
                    { key: 'overview', label: t('vehicle_overview') || 'Overview' },
                    { key: 'features', label: t('features_options') || 'Features' },
                    { key: 'location', label: t('vehicle_location') || 'Showroom' },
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
                  <p style={{ fontSize: 14.5, lineHeight: 1.8, color: 'var(--muted)' }}>
                    {t('car_description')}
                  </p>
                )}

                {activeTab === 'features' && (
                  <div className="nk-grid-2" style={{ gap: 10 }}>
                    {[
                      t('air_conditioning'),
                      t('bluetooth_connectivity'),
                      t('abs'),
                      t('airbags'),
                      t('rear_camera'),
                      t('parking_sensors'),
                      t('alloy_wheels'),
                      t('led_headlights'),
                    ].map((feat, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '9px 12px',
                          borderRadius: 12,
                          background: '#f2f6f6',
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'var(--ink)',
                        }}
                      >
                        <Icon name="check-circle" size={15} style={{ color: 'var(--accent)' }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'location' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: 'var(--muted)' }}>
                    <p>{t('vehicle_location_text')}</p>
                    <strong style={{ color: 'var(--ink)' }}>
                      {t('dealer_name')} — {t('location_address')}
                    </strong>
                    <span>{t('working_hours')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Price & Specs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  type="button"
                  className="nk-btn nk-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    onClose();
                    if (onContact) onContact();
                  }}
                >
                  <Icon name="phone" size={15} />
                  <span>{t('contact_dealer') || 'Contact Dealer'}</span>
                </button>
                <button type="button" className="nk-btn nk-btn-outline" style={{ width: '100%' }} onClick={handleShare}>
                  <Icon name="share" size={15} />
                  <span>{copied ? 'Link Copied!' : 'Share Vehicle'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {lightboxSrc && (
        <div className="nk-lightbox" role="dialog" aria-modal="true" onClick={() => setLightboxSrc(null)}>
          <button
            type="button"
            className="nk-lightbox-close"
            aria-label="Close zoom"
            onClick={() => setLightboxSrc(null)}
          >
            <Icon name="x" size={22} />
          </button>
          <img src={lightboxSrc} alt={fullTitle} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  );
}
