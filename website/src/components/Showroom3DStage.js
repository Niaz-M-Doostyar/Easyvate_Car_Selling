'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { getCurrencySymbol } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { getSpaText } from '@/lib/spaStrings';

const SLIDE_DURATION = 6000;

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
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStartRef = useRef(null);

  // Exclusively show admin-managed slider images (data.carousel)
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
      const cacheBustedImage = rawImage.includes('?') ? `${rawImage}&v=studio2` : `${rawImage}?v=studio2`;

      return {
        key: `flagship-slide-${s.id || idx}`,
        image: cacheBustedImage,
        title,
        model,
        combined,
        priceText,
        vehicle: matchedVehicle,
      };
    });
  }, [carouselSlides, vehicles]);

  const total = slides.length;

  useEffect(() => {
    if (total > 0 && activeIdx >= total) setActiveIdx(0);
  }, [total, activeIdx]);

  const goTo = useCallback(
    (nextIndex) => {
      if (total <= 1) return;
      const wrapped = ((nextIndex % total) + total) % total;
      setDirection(nextIndex >= activeIdx ? 1 : -1);
      setActiveIdx(wrapped);
    },
    [total, activeIdx]
  );

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setActiveIdx((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setActiveIdx((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(goNext, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [total, goNext, activeIdx]);

  const handleDragStart = (e) => {
    dragStartRef.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
  };

  const handleDragEnd = (e) => {
    if (dragStartRef.current == null) return;
    const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? dragStartRef.current;
    const delta = endX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(delta) > 50) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const current = slides[activeIdx];

  const handleInspect = () => {
    if (current?.vehicle && onSelectVehicle) {
      onSelectVehicle(current.vehicle);
    } else if (onBrowseInventory) {
      onBrowseInventory();
    }
  };

  if (total === 0) {
    return (
      <div
        style={{
          width: '100%',
          height: 'clamp(520px, 82svh, 780px)',
          background: '#090d16',
        }}
      />
    );
  }

  return (
    <div
      onMouseDown={handleDragStart}
      onMouseUp={handleDragEnd}
      onTouchStart={handleDragStart}
      onTouchEnd={handleDragEnd}
      style={{
        position: 'relative',
        width: '100%',
        height: 'clamp(520px, 82svh, 780px)',
        overflow: 'hidden',
        background: '#080b12',
        userSelect: 'none',
        cursor: total > 1 ? 'grab' : 'default',
      }}
    >
      {/* Full-Screen Edge-to-Edge Cinema Photography with Directional Parallax Crossfade */}
      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={current.key}
          custom={direction}
          initial={{ opacity: 0, x: direction > 0 ? '4%' : '-4%', scale: 1.07 }}
          animate={{ opacity: 1, x: '0%', scale: 1.0 }}
          exit={{ opacity: 0, x: direction > 0 ? '-3%' : '3%', scale: 1.03 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: 'absolute', inset: 0, zIndex: 1 }}
        >
          <motion.img
            src={current.image}
            alt={current.combined || 'Niazi Khpalwak Motors'}
            draggable={false}
            fetchPriority="high"
            initial={{ scale: 1.0 }}
            animate={{ scale: 1.06 }}
            transition={{ duration: SLIDE_DURATION / 1000, ease: 'linear' }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center center',
              display: 'block',
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* BMW / Porsche Directional Studio Vignette — Clean legibility without darkening the car */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          pointerEvents: 'none',
          background: isRtl
            ? 'linear-gradient(270deg, rgba(6, 9, 16, 0.82) 0%, rgba(6, 9, 16, 0.44) 38%, rgba(6, 9, 16, 0.08) 72%, rgba(6, 9, 16, 0.24) 100%), linear-gradient(180deg, rgba(6, 9, 16, 0.22) 0%, transparent 32%, transparent 65%, rgba(6, 9, 16, 0.72) 100%)'
            : 'linear-gradient(90deg, rgba(6, 9, 16, 0.82) 0%, rgba(6, 9, 16, 0.44) 38%, rgba(6, 9, 16, 0.08) 72%, rgba(6, 9, 16, 0.24) 100%), linear-gradient(180deg, rgba(6, 9, 16, 0.22) 0%, transparent 32%, transparent 65%, rgba(6, 9, 16, 0.72) 100%)',
        }}
      />

      {/* Minimal Editorial Content Overlay — Zero Boxiness, Zero Clutter */}
      <div
        className="vm-container"
        style={{
          position: 'relative',
          zIndex: 5,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingBlock: 'clamp(36px, 5vw, 64px) clamp(26px, 3.5vw, 40px)',
        }}
      >
        <div />

        {/* Center-Left Editorial Headline & Minimal BMW/Porsche Buttons */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ maxWidth: 640, color: '#ffffff' }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: 'rgba(255, 255, 255, 0.76)',
                marginBottom: 14,
              }}
            >
              {locationLabel || 'KANDAHAR'} • NIAZI KHPALWAK MOTORS
            </div>

            <h1
              style={{
                fontSize: 'clamp(40px, 5.6vw, 76px)',
                fontWeight: 700,
                lineHeight: isRtl ? 1.24 : 1.02,
                letterSpacing: isRtl ? 'normal' : '-0.035em',
                color: '#ffffff',
                marginBottom: 14,
              }}
            >
              <bdi>{current.title}</bdi>{' '}
              {current.model && (
                <span style={{ fontWeight: 400, color: 'rgba(255, 255, 255, 0.86)' }}>
                  <bdi>{current.model}</bdi>
                </span>
              )}
            </h1>

            {current.priceText && (
              <div
                dir="ltr"
                style={{
                  fontSize: 'clamp(22px, 2.5vw, 32px)',
                  fontWeight: 600,
                  color: '#ffffff',
                  letterSpacing: '-0.02em',
                  marginBottom: 30,
                  opacity: 0.94,
                }}
              >
                {current.priceText}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleInspect();
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '15px 30px',
                  borderRadius: 4,
                  background: '#ffffff',
                  color: '#090d16',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.02em',
                  transition: 'opacity 0.2s ease, transform 0.2s ease',
                }}
              >
                <span>{detailLabel || ui.inspect}</span>
                <ArrowRight size={16} className="vm-flip-rtl" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onBrowseInventory) onBrowseInventory();
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '15px 28px',
                  borderRadius: 4,
                  background: 'rgba(255, 255, 255, 0.06)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.45)',
                  color: '#ffffff',
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  transition: 'background-color 0.2s ease, border-color 0.2s ease',
                }}
              >
                <span>
                  {browseLabel || 'Explore Inventory'} {totalCars > 0 ? `(${totalCars})` : ''}
                </span>
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Architectural Hairline Progress Strip + Minimal Prev/Next */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            paddingTop: 20,
          }}
        >
          {/* Sleek Porsche/BMW Architectural Progress Bars */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 auto', maxWidth: 460 }}>
            {slides.map((s, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(idx);
                  }}
                  aria-label={`Slide ${idx + 1}: ${s.combined}`}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    paddingBlock: 6,
                    textAlign: 'start',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 11.5,
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.5)',
                      transition: 'color 0.25s',
                    }}
                  >
                    <span dir="ltr" style={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace' }}>
                      0{idx + 1}
                    </span>
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: 130,
                      }}
                    >
                      <bdi>{s.title}</bdi> <bdi>{s.model}</bdi>
                    </span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 2,
                      background: 'rgba(255, 255, 255, 0.24)',
                      overflow: 'hidden',
                    }}
                  >
                    {isActive && (
                      <motion.div
                        key={`line-${activeIdx}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: SLIDE_DURATION / 1000, ease: 'linear' }}
                        style={{
                          height: '100%',
                          background: '#ffffff',
                          transformOrigin: isRtl ? 'right center' : 'left center',
                        }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Minimal Hairline Prev / Next Controls */}
          {total > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous slide"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 255, 255, 0.32)',
                  background: 'rgba(6, 9, 16, 0.28)',
                  backdropFilter: 'blur(8px)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronLeft size={19} className="vm-flip-rtl" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next slide"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 255, 255, 0.32)',
                  background: 'rgba(6, 9, 16, 0.28)',
                  backdropFilter: 'blur(8px)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronRight size={19} className="vm-flip-rtl" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
