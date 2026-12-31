'use client';

import { useRef, useState, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCreative, Keyboard, Parallax, A11y } from 'swiper/modules';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  MapPin,
} from 'lucide-react';
import 'swiper/css';
import 'swiper/css/effect-creative';
import { getCurrencySymbol } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { getSpaText } from '@/lib/spaStrings';
import styles from './Showroom3DStage.module.css';

const SLIDE_DELAY = 5500;

export default function Showroom3DStage({
  vehicles = [],
  carouselSlides = [],
  onSelectVehicle,
  onBrowseInventory,
  locale = 'en',
  detailLabel,
  browseLabel,
  locationLabel,
  totalCars = 0,
}) {
  const ui = getSpaText(locale);
  const isRtl = locale !== 'en';
  const swiperRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = useMemo(() => {
    return (carouselSlides || []).map((s, idx) => {
      const title = String(s.title || '').trim();
      const model = String(s.model || '').trim();
      const combined = `${title} ${model}`.trim();
      const rawPrice = parseFloat(s.price);
      const priceText =
        !Number.isNaN(rawPrice) && rawPrice > 0
          ? `${getCurrencySymbol(s.currency)}${Math.round(rawPrice).toLocaleString('en-US')}`
          : '';

      const lower = combined.toLowerCase();
      const matchedVehicle =
        vehicles.find((v) => {
          const vModel = String(v.model || '').trim().toLowerCase();
          const vFull = `${v.manufacturer || ''} ${v.model || ''}`.trim().toLowerCase();
          return (vFull && vFull === lower) || (vModel && vModel.length >= 2 && lower.includes(vModel));
        }) || null;

      const rawImage = publicAssetUrl(s.image, '/img/hero-bg.jpg');
      const image = rawImage.includes('?') ? `${rawImage}&v=studio2` : `${rawImage}?v=studio2`;

      return {
        key: `modern-slide-${s.id || idx}`,
        image,
        title,
        model,
        combined,
        priceText,
        vehicle: matchedVehicle,
      };
    });
  }, [carouselSlides, vehicles]);

  const total = slides.length;

  const handleToggleAutoplay = () => {
    const sw = swiperRef.current;
    if (!sw?.autoplay) return;
    if (paused) {
      sw.autoplay.start();
      setPaused(false);
    } else {
      sw.autoplay.stop();
      setPaused(true);
    }
  };

  const handleInspect = (slide) => {
    if (slide?.vehicle && onSelectVehicle) {
      onSelectVehicle(slide.vehicle);
    } else if (onBrowseInventory) {
      onBrowseInventory();
    }
  };

  if (total === 0) {
    return <div className={styles.heroSlider} />;
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`${styles.heroSlider} ${isRtl ? styles.isRtl : ''}`}
    >
      <Swiper
        key={`hero-swiper-${locale}-${total}`}
        dir={isRtl ? 'rtl' : 'ltr'}
        onSwiper={(sw) => {
          swiperRef.current = sw;
        }}
        onSlideChange={(sw) => setActiveIdx(sw.realIndex)}
        modules={[Autoplay, EffectCreative, Keyboard, Parallax, A11y]}
        effect="creative"
        creativeEffect={{
          prev: {
            shadow: true,
            translate: [isRtl ? '22%' : '-22%', 0, -180],
            opacity: 0.45,
          },
          next: {
            translate: [isRtl ? '-100%' : '100%', 0, 0],
          },
        }}
        speed={850}
        parallax
        grabCursor
        loop={total > 1}
        keyboard={{ enabled: true }}
        autoplay={
          total > 1
            ? {
                delay: SLIDE_DELAY,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        className={styles.swiperRoot}
      >
        {slides.map((slide, idx) => (
          <SwiperSlide key={slide.key} className={styles.slideInner}>
            {/* Responsive Uncropped Studio Photo Layer */}
            <div className={styles.mediaLayer}>
              <motion.img
                src={slide.image}
                alt={slide.combined || 'Niazi Khpalwak Motors'}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                animate={activeIdx === idx && !paused ? { scale: [1.0, 1.045] } : { scale: 1.01 }}
                transition={{ duration: SLIDE_DELAY / 1000, ease: 'linear' }}
                className={styles.slideImg}
              />
            </div>

            <div aria-hidden="true" className={styles.scrim} />

            {/* Parallax Editorial Content Layer */}
            <div className={`vm-container ${styles.contentWrap}`}>
              <div className={styles.contentBox}>
                <div data-swiper-parallax="-100" className={styles.eyebrowPill}>
                  <Sparkles size={13} style={{ color: '#38bdf8' }} />
                  <span>{ui.featuredSlider}</span>
                  <span style={{ opacity: 0.4 }}>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} /> {locationLabel || 'Kandahar'}
                  </span>
                </div>

                <h1 data-swiper-parallax="-180" className={styles.slideTitle}>
                  <bdi>{slide.title}</bdi>{' '}
                  {slide.model && (
                    <span style={{ fontWeight: 500, color: '#bae6fd' }}>
                      <bdi>{slide.model}</bdi>
                    </span>
                  )}
                </h1>

                <div data-swiper-parallax="-240" className={styles.priceRow}>
                  {slide.priceText && (
                    <div dir="ltr" className={styles.priceValue}>
                      {slide.priceText}
                    </div>
                  )}
                  <span className={styles.verifiedBadge}>
                    <ShieldCheck size={14} />
                    <span>{ui.verifiedLive}</span>
                  </span>
                </div>

                <div data-swiper-parallax="-300" className={styles.ctaRow}>
                  <button type="button" onClick={() => handleInspect(slide)} className={styles.primaryCta}>
                    <span>{detailLabel || ui.inspect}</span>
                    <ArrowRight size={16} className="vm-flip-rtl" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onBrowseInventory && onBrowseInventory()}
                    className={styles.secondaryCta}
                  >
                    <span>
                      {browseLabel || 'Browse Cars'} {totalCars > 0 ? `(${totalCars})` : ''}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Floating Glass Capsule Dock (Flows cleanly below content on mobile!) */}
      {total > 1 && (
        <div className={styles.dockOverlay}>
          <div className={`vm-container ${styles.dockRow}`}>
            <div className={styles.previewDock}>
              {slides.map((s, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => swiperRef.current?.slideToLoop(idx)}
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      paddingBlock: '5px 8px',
                      paddingInline: '5px 12px',
                      borderRadius: 12,
                      background: isActive ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                      border: isActive ? '1px solid rgba(255, 255, 255, 0.28)' : '1px solid transparent',
                      color: '#ffffff',
                      textAlign: 'start',
                      flexShrink: 0,
                      transition: 'background-color 0.25s, border-color 0.25s',
                    }}
                  >
                    <img src={s.image} alt="" className={styles.thumbImg} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
                        <bdi>{s.title}</bdi> <bdi>{s.model}</bdi>
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#93c5fd' }} dir="ltr">
                        {s.priceText}
                      </div>
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        insetInline: 6,
                        height: 2.5,
                        borderRadius: 99,
                        background: 'rgba(255, 255, 255, 0.16)',
                        overflow: 'hidden',
                      }}
                    >
                      {isActive && (
                        <motion.div
                          key={`dock-prog-${activeIdx}-${paused}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: paused ? 0.35 : 1 }}
                          transition={{ duration: paused ? 0.2 : SLIDE_DELAY / 1000, ease: 'linear' }}
                          style={{
                            height: '100%',
                            background: 'linear-gradient(90deg, #38bdf8, #34d399)',
                            transformOrigin: isRtl ? 'right center' : 'left center',
                          }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={styles.controlsDock}>
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label="Previous slide"
                className={styles.circleBtn}
              >
                <ChevronLeft size={18} className="vm-flip-rtl" />
              </button>

              <button
                type="button"
                onClick={handleToggleAutoplay}
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                className={styles.circleBtn}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>

              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Next slide"
                className={`${styles.circleBtn} ${styles.circleBtnPrimary}`}
              >
                <ChevronRight size={18} className="vm-flip-rtl" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
