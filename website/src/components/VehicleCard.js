'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Gauge, Cog, Fuel, ArrowRight, Scale, Check, Camera } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { getSpaText } from '@/lib/spaStrings';
import { isVehicleNonLicensed } from '@/utils/vehicleLicense';

const getImageUrl = (item) => {
  const path = typeof item === 'string' ? item : item?.path;
  return publicAssetUrl(path, '/img/cars/car-1.jpg');
};

const formatEngine = (engineType) => {
  if (!engineType) return 'N/A';
  const s = String(engineType).trim();
  return /^[0-9]+$/.test(s) ? `${s} cc` : s;
};

export function VehicleCard({
  vehicle,
  locale,
  badgeText,
  detailLabel,
  onSelect,
  viewMode = 'grid',
  isSaved = false,
  onToggleSave,
  isCompared = false,
  onToggleCompare,
}) {
  const ui = getSpaText(locale);
  const isNonLicensed = isVehicleNonLicensed(vehicle);
  const title = `${vehicle.manufacturer || ''} ${vehicle.model || ''} ${vehicle.year || ''}`.trim();
  const rawImages = vehicle.images || vehicle.allImages || [];
  const images = rawImages.length > 0 ? rawImages.slice(0, 6).map(getImageUrl) : ['/img/cars/car-1.jpg'];
  const [photoIdx, setPhotoIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
  const cardRef = useRef(null);

  const priceText = vehicle.sellingPrice
    ? formatCurrency(vehicle.sellingPrice, vehicle.sellingPriceCurrency || vehicle.baseCurrency)
    : 'N/A';

  const handleOpen = (e) => {
    if (onSelect) {
      e.preventDefault();
      onSelect(vehicle);
    }
  };

  // Real 3D Perspective Tilt + Specular Glare across the entire ad card
  const handleCardMove = (e) => {
    if (viewMode === 'list') return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - y) * 9,
      ry: (x - 0.5) * 10,
      gx: x * 100,
      gy: y * 100,
      hover: true,
    });
  };

  const handleCardLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
    setPhotoIdx(0);
  };

  // Interactive hover photo scrubber on the image area
  const handlePhotoScrub = (e) => {
    if (images.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
    const idx = Math.floor(ratio * images.length);
    if (idx !== photoIdx) setPhotoIdx(idx);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleCardMove}
      onMouseLeave={handleCardLeave}
      className={`vm-ad-card ${viewMode === 'list' ? 'is-list' : ''} ${isCompared ? 'is-compared' : ''}`}
      style={{
        position: 'relative',
        transform: tilt.hover
          ? `perspective(1050px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-5px)`
          : 'perspective(1050px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transformStyle: 'preserve-3d',
        transition: tilt.hover ? 'transform 0.1s ease-out, box-shadow 0.25s ease' : 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease',
      }}
    >
      {/* Dynamic 3D Specular Light Sheen */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 8,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.32), transparent 52%)`,
          opacity: tilt.hover ? 1 : 0,
          transition: 'opacity 0.22s ease',
        }}
      />

      <div className="vm-ad-media" onMouseMove={handlePhotoScrub} onClick={handleOpen}>
        <div className="vm-ad-top-badges">
          {badgeText && <span className="vm-badge vm-badge-dark">{badgeText}</span>}
          <span className={`vm-badge ${isNonLicensed ? 'vm-badge-amber' : 'vm-badge-emerald'}`}>
            {isNonLicensed ? ui.nonLicensedBadge : ui.licensedBadge}
          </span>
        </div>

        {onToggleSave && (
          <motion.button
            whileTap={{ scale: 0.85 }}
            type="button"
            className={`vm-ad-save-btn ${isSaved ? 'is-saved' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(vehicle.id);
            }}
            aria-label={isSaved ? 'Remove from saved' : 'Save vehicle'}
          >
            <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
          </motion.button>
        )}

        <img src={images[photoIdx] || images[0]} alt={title} loading="lazy" decoding="async" />

        {images.length > 1 && (
          <>
            <span className="vm-photo-count">
              <Camera size={11} style={{ display: 'inline', marginInlineEnd: 3 }} />
              {photoIdx + 1}/{images.length}
            </span>
            <div className="vm-scrub-bars" aria-hidden="true">
              {images.map((_, idx) => (
                <span key={idx} className={`vm-scrub-bar ${idx === photoIdx ? 'is-active' : ''}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="vm-ad-body">
        <div>
          <h3 className="vm-ad-title" onClick={handleOpen}>
            <Link href={`/${locale}/carDetails?id=${vehicle.id}`} onClick={handleOpen}>
              <bdi>{vehicle.manufacturer}</bdi>{' '}
              <bdi>{vehicle.model}</bdi>{' '}
              <bdi dir="ltr">{vehicle.year}</bdi>
            </Link>
          </h3>
          {vehicle.category && (
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--vm-subtle)', marginTop: 2 }}>
              {vehicle.category} {vehicle.color ? `• ${vehicle.color}` : ''}
            </div>
          )}
        </div>

        <div className="vm-ad-specs">
          <span className="vm-spec-chip">
            <Gauge size={13} />
            <span>{vehicle.mileage ? `${Number(vehicle.mileage).toLocaleString()} km` : 'N/A'}</span>
          </span>
          <span className="vm-spec-chip">
            <Cog size={13} />
            <span>{vehicle.transmission || 'N/A'}</span>
          </span>
          <span className="vm-spec-chip">
            <Fuel size={13} />
            <span>{formatEngine(vehicle.engineType)}</span>
          </span>
        </div>

        <div className="vm-ad-footer">
          <span className="vm-ad-price" dir="ltr">{priceText}</span>

          <div className="vm-ad-actions">
            {onToggleCompare && (
              <button
                type="button"
                className={`vm-cmp-btn ${isCompared ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCompare(vehicle);
                }}
              >
                {isCompared ? <Check size={13} /> : <Scale size={13} />}
                <span>{isCompared ? ui.added : ui.compare}</span>
              </button>
            )}
            <Link
              href={`/${locale}/carDetails?id=${vehicle.id}`}
              onClick={handleOpen}
              className="vm-inspect-btn"
              aria-label={`${detailLabel || ui.inspect}: ${title}`}
            >
              <span>{detailLabel || ui.inspect}</span>
              <ArrowRight size={13} className="vm-flip-rtl" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="vm-ad-card" aria-hidden="true">
      <div className="vm-ad-media vm-skeleton" style={{ borderRadius: 0 }} />
      <div className="vm-ad-body">
        <div className="vm-skeleton" style={{ height: 22, width: '78%' }} />
        <div style={{ display: 'flex', gap: 7 }}>
          <div className="vm-skeleton" style={{ height: 26, width: 74 }} />
          <div className="vm-skeleton" style={{ height: 26, width: 68 }} />
          <div className="vm-skeleton" style={{ height: 26, width: 60 }} />
        </div>
        <div className="vm-ad-footer">
          <div className="vm-skeleton" style={{ height: 26, width: 108 }} />
          <div className="vm-skeleton" style={{ height: 32, width: 96 }} />
        </div>
      </div>
    </div>
  );
}
