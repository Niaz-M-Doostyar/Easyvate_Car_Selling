'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs } from 'swiper/modules';
import { X, Phone, Share2, Heart, Scale, Check, CheckCircle2, Expand, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { fetchCached } from '@/lib/clientCache';

const getImageUrl = (path) => publicAssetUrl(path, '/img/cars/details/cd-1.jpg');

export default function VehicleDetailModal({
  vehicle: initialVehicle,
  locale,
  onClose,
  onContact,
  isSaved = false,
  onToggleSave,
  isCompared = false,
  onToggleCompare,
}) {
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
    window.__nkLenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (lightboxSrc) setLightboxSrc(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.__nkLenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [initialVehicle, lightboxSrc, onClose]);

  if (!vehicle) return null;

  const rawImages = vehicle.images || vehicle.allImages || [];
  const images = rawImages.map((img) => (typeof img === 'string' ? img : img?.path)).filter(Boolean);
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
      } catch {}
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="vm-modal-backdrop"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="vm-modal-panel"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="vm-modal-head">
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span className="vm-badge vm-badge-emerald">
                  <ShieldCheck size={12} /> Verified Showroom Ad
                </span>
                {vehicle.category && <span className="vm-badge vm-badge-blue">{vehicle.category}</span>}
              </div>
              <h2 style={{ fontSize: 'clamp(22px, 2.6vw, 30px)', fontWeight: 800, color: 'var(--vm-ink)' }}>
                {fullTitle}
              </h2>
            </div>
            <button type="button" className="vm-close-btn" aria-label="Close" onClick={onClose}>
              <X size={18} />
            </button>
          </div>

          <div className="vm-details-grid">
            {/* Gallery + Tabs */}
            <div>
              <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', background: '#0f172a', aspectRatio: '16 / 10' }}>
                {images.length > 0 ? (
                  <Swiper
                    modules={[Navigation, Pagination, Thumbs]}
                    navigation
                    pagination={{ clickable: true }}
                    thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                    spaceBetween={0}
                    slidesPerView={1}
                    className="vm-swiper"
                  >
                    {images.map((path, idx) => {
                      const src = getImageUrl(path);
                      return (
                        <SwiperSlide key={idx}>
                          <img
                            src={src}
                            alt={`${fullTitle} ${idx + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'contain', cursor: 'zoom-in' }}
                            onClick={() => setLightboxSrc(src)}
                          />
                          <button
                            type="button"
                            onClick={() => setLightboxSrc(src)}
                            aria-label="Fullscreen zoom"
                            style={{
                              position: 'absolute',
                              bottom: 12,
                              insetInlineEnd: 12,
                              zIndex: 5,
                              width: 36,
                              height: 36,
                              borderRadius: '50%',
                              background: 'rgba(15,23,42,0.75)',
                              color: '#ffffff',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Expand size={16} />
                          </button>
                        </SwiperSlide>
                      );
                    })}
                  </Swiper>
                ) : (
                  <img src="/img/cars/details/cd-1.jpg" alt={fullTitle} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                )}
              </div>

              {images.length > 1 && (
                <div style={{ marginTop: 10 }}>
                  <Swiper onSwiper={setThumbsSwiper} modules={[Thumbs]} spaceBetween={8} slidesPerView={5} watchSlidesProgress>
                    {images.map((path, idx) => (
                      <SwiperSlide key={idx}>
                        <img
                          src={getImageUrl(path)}
                          alt=""
                          loading="lazy"
                          style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 10, cursor: 'pointer' }}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              )}

              <div style={{ marginTop: 22 }}>
                <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--vm-line)', marginBottom: 16 }}>
                  {[
                    { key: 'overview', label: t('vehicle_overview') || 'Overview' },
                    { key: 'features', label: t('features_options') || 'Features' },
                    { key: 'location', label: t('vehicle_location') || 'Showroom' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      style={{
                        padding: '10px 14px',
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: activeTab === tab.key ? 'var(--vm-primary)' : 'var(--vm-muted)',
                        borderBottom: `2px solid ${activeTab === tab.key ? 'var(--vm-primary)' : 'transparent'}`,
                        marginBottom: -1,
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'overview' && (
                  <p style={{ fontSize: 14.5, lineHeight: 1.78, color: 'var(--vm-muted)' }}>{t('car_description')}</p>
                )}

                {activeTab === 'features' && (
                  <div className="vm-grid-2" style={{ gap: 10 }}>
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
                          borderRadius: 11,
                          background: 'var(--vm-bg)',
                          fontSize: 13,
                          fontWeight: 700,
                          color: 'var(--vm-ink)',
                        }}
                      >
                        <CheckCircle2 size={15} style={{ color: 'var(--vm-emerald)', flexShrink: 0 }} />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'location' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, color: 'var(--vm-muted)' }}>
                    <p>{t('vehicle_location_text')}</p>
                    <strong style={{ color: 'var(--vm-ink)' }}>{t('dealer_name')} — {t('location_address')}</strong>
                    <span>{t('working_hours')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar: Price, Actions & Specs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)', color: '#ffffff', borderRadius: 18, padding: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#93c5fd', marginBottom: 4 }}>
                  {t('price_label') || 'Showroom Price'}
                </div>
                <div style={{ fontSize: 30, fontWeight: 800 }} dir="ltr">{formattedPrice}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {onToggleSave && (
                  <button
                    type="button"
                    className="vm-btn vm-btn-outline"
                    style={isSaved ? { borderColor: 'var(--vm-rose)', color: 'var(--vm-rose)', background: '#fff1f2' } : undefined}
                    onClick={() => onToggleSave(vehicle.id)}
                  >
                    <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
                    <span>{isSaved ? 'Saved' : 'Save Ad'}</span>
                  </button>
                )}
                {onToggleCompare && (
                  <button
                    type="button"
                    className="vm-btn vm-btn-outline"
                    style={isCompared ? { borderColor: 'var(--vm-primary)', color: 'var(--vm-primary)', background: 'var(--vm-primary-soft)' } : undefined}
                    onClick={() => onToggleCompare(vehicle)}
                  >
                    {isCompared ? <Check size={15} /> : <Scale size={15} />}
                    <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                  </button>
                )}
              </div>

              <div style={{ background: 'var(--vm-bg)', borderRadius: 16, padding: '6px 16px', border: '1px solid var(--vm-line)' }}>
                {specs.map((spec, idx) => (
                  <div key={idx} className="vm-spec-row">
                    <span>{spec.label}</span>
                    <span>{spec.value || '—'}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  type="button"
                  className="vm-btn vm-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    onClose();
                    if (onContact) onContact();
                  }}
                >
                  <Phone size={15} />
                  <span>{t('contact_dealer') || 'Contact Showroom'}</span>
                </button>
                <button type="button" className="vm-btn vm-btn-ghost" style={{ width: '100%' }} onClick={handleShare}>
                  <Share2 size={15} />
                  <span>{copied ? 'Link Copied!' : 'Share Vehicle Ad'}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {lightboxSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="nk-lightbox"
            onClick={() => setLightboxSrc(null)}
          >
            <button type="button" className="nk-lightbox-close" onClick={() => setLightboxSrc(null)} aria-label="Close zoom">
              <X size={20} />
            </button>
            <img src={lightboxSrc} alt={fullTitle} onClick={(e) => e.stopPropagation()} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
