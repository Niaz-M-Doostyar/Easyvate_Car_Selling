'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Pause, Play } from 'lucide-react';
import { getCurrencySymbol } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { getSpaText } from '@/lib/spaStrings';

const SLIDE_DURATION = 5500; // ms

export default function Showroom3DStage({
  vehicles = [],
  carouselSlides = [],
  onSelectVehicle,
  onBrowseInventory,
  locale = 'en',
  detailLabel,
}) {
  const ui = getSpaText(locale);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef(null);

  // Only show admin-managed slider images (data.carousel)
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

      return {
        key: `hero-slide-${s.id || idx}`,
        image: publicAssetUrl(s.image, '/img/hero-bg.jpg'),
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

  // Smooth auto-advance timer
  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(goNext, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [isPaused, total, goNext, activeIdx]);

  // Subtle mouse-driven parallax depth on full-bleed car photo
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * -16, y: ny * -10 });
  };

  const handleDragStart = (e) => {
    dragStartRef.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
  };

  const handleDragEnd = (e) => {
    if (dragStartRef.current == null) return;
    const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? dragStartRef.current;
    const delta = endX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(delta) > 45) {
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
          borderRadius: 28,
          height: 'clamp(360px, 46vw, 520px)',
          background: 'linear-gradient(135deg, #0f172a, #1e293b)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#94a3b8',
          fontWeight: 700,
        }}
      >
        Loading showroom...
      </div>
    );
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setTilt({ x: 0, y: 0 });
      }}
      onMouseDown={handleDragStart}
      onMouseUp={handleDragEnd}
      onTouchStart={handleDragStart}
      onTouchEnd={handleDragEnd}
      style={{
        position: 'relative',
        width: '100%',
        height: 'clamp(390px, 46vw, 540px)',
        borderRadius: 28,
        overflow: 'hidden',
        background: '#0b1120',
        boxShadow: '0 28px 75px rgba(15, 23, 42, 0.18), 0 4px 16px rgba(15, 23, 42, 0.08)',
        border: '1px solid rgba(15, 23, 42, 0.08)',
        userSelect: 'none',
        cursor: total > 1 ? 'grab' : 'default',
      }}
    >
      {/* Full-Bleed Cinema Vehicle Photography with Ken Burns + Mouse Parallax */}
      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={current.key}
          custom={direction}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1.02 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'absolute',
            inset: -14,
            zIndex: 1,
          }}
        >
          <motion.img
            src={current.image}
            alt={current.combined || 'Featured Vehicle'}
            draggable={false}
            fetchPriority="high"
            animate={{
              x: tilt.x,
              y: tilt.y,
              scale: isPaused ? 1.02 : [1.02, 1.07],
            }}
            transition={{
              x: { type: 'spring', stiffness: 120, damping: 20 },
              y: { type: 'spring', stiffness: 120, damping: 20 },
              scale: { duration: SLIDE_DURATION / 1000, ease: 'linear' },
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 52%',
              display: 'block',
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Clean Studio Vignette — Keeps the car bright & clear, guarantees crisp text legibility */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(15, 23, 42, 0.32) 0%, rgba(15, 23, 42, 0.02) 34%, rgba(15, 23, 42, 0.14) 56%, rgba(9, 13, 24, 0.88) 100%)',
        }}
      />

      {/* Top Minimal Floating Glass Controls */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          insetInline: 22,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 14px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.52)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            color: '#ffffff',
            fontSize: 11.5,
            fontWeight: 700,
            letterSpacing: '0.08em',
          }}
        >
          <Sparkles size={13} style={{ color: '#38bdf8' }} />
          <span>{ui.featuredSlider}</span>
          <span style={{ opacity: 0.45 }}>|</span>
          <span dir="ltr" style={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace', opacity: 0.9 }}>
            0{activeIdx + 1} / 0{total}
          </span>
        </div>

        {total > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPaused((p) => !p);
              }}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'rgba(15, 23, 42, 0.5)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.2s, transform 0.2s',
              }}
            >
              {isPaused ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous slide"
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.16)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 255, 255, 0.26)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.2s, transform 0.2s',
              }}
            >
              <ChevronLeft size={18} className="vm-flip-rtl" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next slide"
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.16)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 255, 255, 0.26)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.2s, transform 0.2s',
              }}
            >
              <ChevronRight size={18} className="vm-flip-rtl" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Luxury Editorial Overlay + Interactive Glass Slide Switcher Cards */}
      <div
        style={{
          position: 'absolute',
          bottom: 46,
          insetInline: 'clamp(18px, 3vw, 34px)',
          zIndex: 10,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        {/* Left: Animated Vehicle Headline, Price & Primary Pill CTA */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}
          >
            <h2
              style={{
                fontSize: 'clamp(26px, 3.6vw, 46px)',
                fontWeight: 800,
                lineHeight: 1.08,
                color: '#ffffff',
                letterSpacing: locale === 'en' ? '-0.03em' : 'normal',
                textShadow: '0 4px 24px rgba(0, 0, 0, 0.45)',
              }}
            >
              <bdi>{current.title}</bdi>{' '}
              {current.model && (
                <bdi style={{ color: '#93c5fd', fontWeight: 700 }}>{current.model}</bdi>
              )}
            </h2>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              {current.priceText && (
                <div
                  dir="ltr"
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    background: 'rgba(255, 255, 255, 0.14)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    color: '#ffffff',
                    fontSize: 'clamp(18px, 2vw, 24px)',
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {current.priceText}
                </div>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleInspect();
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '11px 22px',
                  borderRadius: 999,
                  background: '#ffffff',
                  color: '#0f172a',
                  fontSize: 14,
                  fontWeight: 800,
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
                  transition: 'transform 0.2s ease, background-color 0.2s ease',
                }}
              >
                <span>{detailLabel || ui.inspect}</span>
                <ArrowRight size={16} className="vm-flip-rtl" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Right: Sleek Glassmorphic Story-Progress Slide Selector Cards */}
        {total > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              maxWidth: '100%',
            }}
          >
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
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px 11px 8px',
                    borderRadius: 16,
                    minWidth: 175,
                    background: isActive ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.56)',
                    backdropFilter: 'blur(18px)',
                    WebkitBackdropFilter: 'blur(18px)',
                    border: isActive
                      ? '1px solid rgba(255, 255, 255, 0.45)'
                      : '1px solid rgba(255, 255, 255, 0.14)',
                    color: '#ffffff',
                    textAlign: 'start',
                    transition: 'background-color 0.25s, border-color 0.25s, transform 0.25s',
                    transform: isActive ? 'translateY(-2px)' : 'none',
                  }}
                >
                  <img
                    src={s.image}
                    alt=""
                    style={{
                      width: 54,
                      height: 38,
                      borderRadius: 10,
                      objectFit: 'cover',
                      flexShrink: 0,
                      border: '1px solid rgba(255,255,255,0.2)',
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 800,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: 112,
                      }}
                    >
                      <bdi>{s.title}</bdi> <bdi>{s.model}</bdi>
                    </div>
                    {s.priceText && (
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: '#93c5fd' }} dir="ltr">
                        {s.priceText}
                      </div>
                    )}
                  </div>

                  {/* Animated Story-Style Progress Track Along Bottom Edge */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      insetInline: 0,
                      height: 3,
                      background: 'rgba(255, 255, 255, 0.16)',
                    }}
                  >
                    {isActive && (
                      <motion.div
                        key={`prog-${activeIdx}-${isPaused}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isPaused ? 0.4 : 1 }}
                        transition={{
                          duration: isPaused ? 0.2 : SLIDE_DURATION / 1000,
                          ease: 'linear',
                        }}
                        style={{
                          height: '100%',
                          background: 'linear-gradient(90deg, #38bdf8, #34d399)',
                          transformOrigin: locale === 'en' ? 'left center' : 'right center',
                        }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
