'use client';

import { useRef, useState, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCreative, Keyboard, Parallax, A11y } from 'swiper/modules';
import { motion, AnimatePresence } from 'framer-motion';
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

  // Show exclusively admin-managed slider images with cache-busting for the new 16:9 studio photos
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
  const activeSlide = slides[activeIdx] || slides[0];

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
    return (
      <div
        style={{
          width: '100%',
          height: 'clamp(500px, 78svh, 740px)',
          background: '#0b1120',
        }}
      />
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 'clamp(500px, 78svh, 740px)',
        overflow: 'hidden',
        background: '#090d16',
      }}
    >
      {/* Industry-Standard Modern Swiper Creative + Parallax Engine */}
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
        style={{ width: '100%', height: '100%' }}
      >
        {slides.map((slide, idx) => (
          <SwiperSlide key={slide.key} style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Full-Bleed Crisp 16:9 Studio Car Photography with Gentle Zoom */}
            <motion.img
              src={slide.image}
              alt={slide.combined || 'Niazi Khpalwak Motors'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              animate={activeIdx === idx && !paused ? { scale: [1.0, 1.055] } : { scale: 1.02 }}
              transition={{ duration: SLIDE_DELAY / 1000, ease: 'linear' }}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center center',
                display: 'block',
              }}
            />

            {/* Soft Directional Feather Scrim — Protects Text, Leaves Car Crystal Bright */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background: isRtl
                  ? 'linear-gradient(270deg, rgba(8, 12, 22, 0.84) 0%, rgba(8, 12, 22, 0.48) 34%, rgba(8, 12, 22, 0.04) 64%, rgba(8, 12, 22, 0.14) 100%), linear-gradient(180deg, rgba(8, 12, 22, 0.18) 0%, transparent 28%, transparent 66%, rgba(8, 12, 22, 0.78) 100%)'
                  : 'linear-gradient(90deg, rgba(8, 12, 22, 0.84) 0%, rgba(8, 12, 22, 0.48) 34%, rgba(8, 12, 22, 0.04) 64%, rgba(8, 12, 22, 0.14) 100%), linear-gradient(180deg, rgba(8, 12, 22, 0.18) 0%, transparent 28%, transparent 66%, rgba(8, 12, 22, 0.78) 100%)',
              }}
            />

            {/* Parallax Editorial Content Layer */}
            <div
              className="vm-container"
              style={{
                position: 'relative',
                zIndex: 4,
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                paddingBottom: 76,
              }}
            >
              <div style={{ maxWidth: 540, color: '#ffffff' }}>
                <div
                  data-swiper-parallax="-120"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: 'rgba(255, 255, 255, 0.12)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    fontSize: 11.5,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#e0f2fe',
                    marginBottom: 18,
                  }}
                >
                  <Sparkles size={13} style={{ color: '#38bdf8' }} />
                  <span>{ui.featuredSlider}</span>
                  <span style={{ opacity: 0.4 }}>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} /> {locationLabel || 'Kandahar'}
                  </span>
                </div>

                <h1
                  data-swiper-parallax="-220"
                  style={{
                    fontSize: 'clamp(38px, 5vw, 68px)',
                    fontWeight: 800,
                    lineHeight: isRtl ? 1.24 : 1.04,
                    letterSpacing: isRtl ? 'normal' : '-0.035em',
                    color: '#ffffff',
                    marginBottom: 14,
                    textShadow: '0 6px 28px rgba(0, 0, 0, 0.35)',
                  }}
                >
                  <bdi>{slide.title}</bdi>{' '}
                  {slide.model && (
                    <span style={{ fontWeight: 500, color: '#bae6fd' }}>
                      <bdi>{slide.model}</bdi>
                    </span>
                  )}
                </h1>

                {/* Price + Trust Badge Row */}
                <div
                  data-swiper-parallax="-280"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 16,
                    marginBottom: 28,
                  }}
                >
                  {slide.priceText && (
                    <div
                      dir="ltr"
                      style={{
                        fontSize: 'clamp(24px, 2.8vw, 34px)',
                        fontWeight: 800,
                        color: '#ffffff',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {slide.priceText}
                    </div>
                  )}
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: 'rgba(16, 185, 129, 0.2)',
                      border: '1px solid rgba(52, 211, 153, 0.4)',
                      color: '#6ee7b7',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <ShieldCheck size={14} />
                    <span>{ui.verifiedLive}</span>
                  </span>
                </div>

                {/* Modern Rounded-Pill Action Buttons */}
                <div
                  data-swiper-parallax="-340"
                  style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}
                >
                  <button
                    type="button"
                    onClick={() => handleInspect(slide)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '14px 26px',
                      borderRadius: 999,
                      background: '#2563eb',
                      color: '#ffffff',
                      fontSize: 14.5,
                      fontWeight: 700,
                      boxShadow: '0 12px 32px rgba(37, 99, 235, 0.45)',
                      transition: 'transform 0.2s ease, background-color 0.2s ease',
                    }}
                  >
                    <span>{detailLabel || ui.inspect}</span>
                    <ArrowRight size={16} className="vm-flip-rtl" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onBrowseInventory && onBrowseInventory()}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '14px 24px',
                      borderRadius: 999,
                      background: 'rgba(255, 255, 255, 0.14)',
                      backdropFilter: 'blur(14px)',
                      WebkitBackdropFilter: 'blur(14px)',
                      border: '1px solid rgba(255, 255, 255, 0.28)',
                      color: '#ffffff',
                      fontSize: 14.5,
                      fontWeight: 700,
                    }}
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

      {/* ====================================================================
          MODERN FLOATING GLASS CAPSULE SLIDER DOCK (Bottom Interactive Bar)
         ==================================================================== */}
      {total > 1 && (
        <div
          style={{
            position: 'absolute',
            bottom: 22,
            insetInline: 0,
            zIndex: 15,
            pointerEvents: 'none',
          }}
        >
          <div
            className="vm-container"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            {/* Interactive Slide Preview Cards with Smooth Progress Line */}
            <div
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 6,
                borderRadius: 20,
                background: 'rgba(9, 13, 24, 0.62)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
                maxWidth: '100%',
                overflowX: 'auto',
              }}
            >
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
                      gap: 10,
                      padding: '6px 14px 9px 6px',
                      borderRadius: 14,
                      background: isActive ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                      border: isActive ? '1px solid rgba(255, 255, 255, 0.28)' : '1px solid transparent',
                      color: '#ffffff',
                      textAlign: 'start',
                      flexShrink: 0,
                      transition: 'background-color 0.25s, border-color 0.25s',
                    }}
                  >
                    <img
                      src={s.image}
                      alt=""
                      style={{
                        width: 56,
                        height: 36,
                        borderRadius: 9,
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap' }}>
                        <bdi>{s.title}</bdi> <bdi>{s.model}</bdi>
                      </div>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: '#93c5fd' }} dir="ltr">
                        {s.priceText}
                      </div>
                    </div>

                    {/* Smooth Active Progress Bar */}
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

            {/* Clean Circular Prev / Play-Pause / Next Glass Controls */}
            <div
              style={{
                pointerEvents: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: 6,
                borderRadius: 999,
                background: 'rgba(9, 13, 24, 0.62)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
              }}
            >
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label="Previous slide"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronLeft size={18} className="vm-flip-rtl" />
              </button>

              <button
                type="button"
                onClick={handleToggleAutoplay}
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>

              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Next slide"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: '#2563eb',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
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
