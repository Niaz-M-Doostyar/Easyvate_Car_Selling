'use client';

import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import { Icon } from '@/components/Icons';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';

const getImageUrl = (path) => publicAssetUrl(path, '/img/cars/car-1.jpg');

export function VehicleCard({ vehicle, locale, badgeText, detailLabel, onSelect }) {
  const title = `${vehicle.manufacturer || ''} ${vehicle.model || ''} ${vehicle.year || ''}`.trim();
  const images = vehicle.images || vehicle.allImages || [];
  const priceText = vehicle.sellingPrice
    ? formatCurrency(vehicle.sellingPrice, vehicle.sellingPriceCurrency || vehicle.baseCurrency)
    : 'N/A';

  const handleOpen = (e) => {
    if (onSelect) {
      e.preventDefault();
      onSelect(vehicle);
    }
  };

  return (
    <article className="nk-car-card">
      <div className="nk-car-media">
        {badgeText && <span className="nk-car-badge">{badgeText}</span>}
        {images.length > 1 ? (
          <Swiper
            modules={[Navigation, Pagination]}
            spaceBetween={0}
            slidesPerView={1}
            loop
            navigation
            pagination={{ clickable: true }}
            className="nk-swiper"
          >
            {images.slice(0, 6).map((img, idx) => (
              <SwiperSlide key={idx}>
                <img
                  src={getImageUrl(img)}
                  alt={idx === 0 ? title : ''}
                  loading="lazy"
                  decoding="async"
                  style={{ cursor: onSelect ? 'pointer' : 'default' }}
                  onClick={handleOpen}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <Link
            href={`/${locale}/carDetails?id=${vehicle.id}`}
            onClick={handleOpen}
            style={{ display: 'block', height: '100%' }}
          >
            <img
              src={images[0] ? getImageUrl(images[0]) : '/img/cars/car-1.jpg'}
              alt={title}
              loading="lazy"
              decoding="async"
            />
          </Link>
        )}
      </div>

      <div className="nk-car-body">
        <h3 className="nk-car-title">
          <Link href={`/${locale}/carDetails?id=${vehicle.id}`} onClick={handleOpen}>
            {title}
          </Link>
        </h3>

        <div className="nk-car-specs">
          <span className="nk-spec-pill">
            <Icon name="gauge" size={12} />
            <span>{vehicle.mileage ? `${Number(vehicle.mileage).toLocaleString()} km` : 'N/A'}</span>
          </span>
          <span className="nk-spec-pill">
            <Icon name="cog" size={12} />
            <span>{vehicle.transmission || 'N/A'}</span>
          </span>
          <span className="nk-spec-pill">
            <Icon name="fuel" size={12} />
            <span>
              {vehicle.engineType
                ? /^[0-9]+$/.test(String(vehicle.engineType).trim())
                  ? `${vehicle.engineType} cc`
                  : vehicle.engineType
                : 'N/A'}
            </span>
          </span>
        </div>

        <div className="nk-car-footer">
          <span className="nk-car-price" dir="ltr">{priceText}</span>
          <Link
            href={`/${locale}/carDetails?id=${vehicle.id}`}
            onClick={handleOpen}
            className="nk-car-cta"
            aria-label={`${detailLabel}: ${title}`}
          >
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="nk-car-card" aria-hidden="true">
      <div className="nk-car-media nk-skeleton" style={{ borderRadius: 0 }} />
      <div className="nk-car-body">
        <div className="nk-skeleton" style={{ height: 22, width: '76%' }} />
        <div style={{ display: 'flex', gap: 7 }}>
          <div className="nk-skeleton" style={{ height: 24, width: 72, borderRadius: 999 }} />
          <div className="nk-skeleton" style={{ height: 24, width: 66, borderRadius: 999 }} />
          <div className="nk-skeleton" style={{ height: 24, width: 60, borderRadius: 999 }} />
        </div>
        <div className="nk-car-footer">
          <div className="nk-skeleton" style={{ height: 24, width: 108 }} />
          <div className="nk-skeleton" style={{ height: 38, width: 38, borderRadius: '50%' }} />
        </div>
      </div>
    </div>
  );
}
