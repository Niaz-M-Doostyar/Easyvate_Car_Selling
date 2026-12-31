'use client';

import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icons';
import { VehicleCard, VehicleCardSkeleton } from '@/components/VehicleCard';
import VehicleDetailModal from '@/components/VehicleDetailModal';
import { getCurrencySymbol } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { fetchCached, getCachedSync } from '@/lib/clientCache';
import styles from './home.module.css';

const getImageUrl = (path) => publicAssetUrl(path, '/img/cars/car-1.jpg');

const EMPTY_FILTERS = {
  brand: '',
  model: '',
  year: '',
  mileage: '',
  transmission: '',
  fuelType: '',
  steering: '',
  color: '',
  minPrice: '',
  maxPrice: '',
};

const normalizeUrl = (url) => {
  if (!url || url === '#') return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
};

export default function HomePage() {
  const { t } = useTranslation('common');
  const params = useParams();
  const locale = params?.locale || 'en';

  const homeKey = `/api/home-cars?locale=${locale}`;
  const aboutKey = `/api/about?locale=${locale}`;
  const teamKey = `/api/team?locale=${locale}`;
  const contactKey = `/api/contact?locale=${locale}`;

  const [cars, setCars] = useState(() => getCachedSync(homeKey)?.cars || { all: [], container: [], licensed: [] });
  const [allVehicles, setAllVehicles] = useState(() => getCachedSync('/api/vehicles')?.vehicles || []);
  const [carouselSlides, setCarouselSlides] = useState(() => getCachedSync(homeKey)?.carousel || []);
  const [testimonials, setTestimonials] = useState(() => getCachedSync(homeKey)?.testimonials || []);
  const [chooseVideo, setChooseVideo] = useState(() => getCachedSync(homeKey)?.chooseVideo || null);
  const [aboutData, setAboutData] = useState(() => getCachedSync(aboutKey)?.about || null);
  const [teamMembers, setTeamMembers] = useState(() => getCachedSync(teamKey)?.members || []);
  const [contacts, setContacts] = useState(() => getCachedSync(contactKey)?.contacts || []);
  const [loading, setLoading] = useState(!getCachedSync(homeKey));

  // SPA UI State
  const [activeSection, setActiveSection] = useState('top');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const videoRef = useRef(null);

  // Fetch all SPA datasets in parallel with client caching
  useEffect(() => {
    let active = true;

    fetchCached(homeKey, 60_000)
      .then((data) => {
        if (!active || !data) return;
        setCars(data.cars || { all: [], container: [], licensed: [] });
        setCarouselSlides(data.carousel || []);
        setTestimonials(data.testimonials || []);
        setChooseVideo(data.chooseVideo || null);
        setLoading(false);
      })
      .catch(() => active && setLoading(false));

    fetchCached('/api/vehicles', 60_000)
      .then((data) => active && data?.vehicles && setAllVehicles(data.vehicles))
      .catch(() => {});

    fetchCached(aboutKey, 300_000)
      .then((data) => active && data?.about && setAboutData(data.about))
      .catch(() => {});

    fetchCached(teamKey, 300_000)
      .then((data) => active && data?.members && setTeamMembers(data.members))
      .catch(() => {});

    fetchCached(contactKey, 300_000)
      .then((data) => active && data?.contacts && setContacts(data.contacts))
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [homeKey, aboutKey, teamKey, contactKey]);

  // Scroll progress bar & active chapter spy
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const sectionIds = ['top', 'inventory', 'services', 'about', 'team', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('nk-motion-paused', motionPaused);
    return () => document.body.classList.remove('nk-motion-paused');
  }, [motionPaused]);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  }, []);

  // Pool of vehicles for the SPA Inventory Explorer
  const categoryPool = useMemo(() => {
    if (activeCategory === 'container') return cars.container || [];
    if (activeCategory === 'licensed') return cars.licensed || [];
    return allVehicles.length > 0 ? allVehicles : cars.all || [];
  }, [activeCategory, allVehicles, cars]);

  const getUniqueValues = useCallback(
    (key) => {
      const src = allVehicles.length > 0 ? allVehicles : cars.all || [];
      return [...new Set(src.map((v) => v[key]).filter(Boolean))].sort();
    },
    [allVehicles, cars.all]
  );

  const filteredModels = useMemo(() => {
    const src = allVehicles.length > 0 ? allVehicles : cars.all || [];
    if (!filters.brand) return getUniqueValues('model');
    return [...new Set(src.filter((v) => v.manufacturer === filters.brand).map((v) => v.model).filter(Boolean))].sort();
  }, [filters.brand, allVehicles, cars.all, getUniqueValues]);

  const filteredVehicles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = categoryPool.filter((v) => {
      const matchQ =
        !q ||
        v.manufacturer?.toLowerCase().includes(q) ||
        v.model?.toLowerCase().includes(q) ||
        v.category?.toLowerCase().includes(q) ||
        String(v.year || '').includes(q);
      const matchBrand = !filters.brand || v.manufacturer === filters.brand;
      const matchModel = !filters.model || v.model === filters.model;
      const matchYear = !filters.year || Number(v.year) === Number(filters.year);
      const matchTrans = !filters.transmission || v.transmission === filters.transmission;
      const matchFuel = !filters.fuelType || v.fuelType === filters.fuelType;
      const matchSteer = !filters.steering || v.steering === filters.steering;
      const matchColor = !filters.color || v.color === filters.color;
      const maxKm = filters.mileage ? Number(filters.mileage) : null;
      const matchKm = maxKm === null || (v.mileage != null && Number(v.mileage) <= maxKm);
      const minP = filters.minPrice ? Number(filters.minPrice) : null;
      const maxP = filters.maxPrice ? Number(filters.maxPrice) : null;
      const matchMinP = minP === null || (v.sellingPrice != null && Number(v.sellingPrice) >= minP);
      const matchMaxP = maxP === null || (v.sellingPrice != null && Number(v.sellingPrice) <= maxP);
      return (
        matchQ &&
        matchBrand &&
        matchModel &&
        matchYear &&
        matchTrans &&
        matchFuel &&
        matchSteer &&
        matchColor &&
        matchKm &&
        matchMinP &&
        matchMaxP
      );
    });

    if (sortBy === 'price-low') {
      return [...list].sort((a, b) => (Number(a.sellingPrice) || 0) - (Number(b.sellingPrice) || 0));
    }
    if (sortBy === 'price-high') {
      return [...list].sort((a, b) => (Number(b.sellingPrice) || 0) - (Number(a.sellingPrice) || 0));
    }
    return list;
  }, [categoryPool, searchTerm, filters, sortBy]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => (name === 'brand' ? { ...prev, brand: value, model: '' } : { ...prev, [name]: value }));
    setVisibleCount(9);
  };

  const resetAllFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearchTerm('');
    setSortBy('');
    setActiveCategory('all');
    setVisibleCount(9);
  };

  const activeFilterEntries = Object.entries(filters).filter(([, v]) => Boolean(v));

  const services = [
    {
      num: '01',
      icon: 'car',
      color: '#438e86',
      bg: 'rgba(67, 142, 134, 0.12)',
      title: t('container'),
      desc: t('containerDesc'),
    },
    {
      num: '02',
      icon: 'key',
      color: '#6b7db5',
      bg: 'rgba(107, 125, 181, 0.12)',
      title: t('document'),
      desc: t('documentDesc'),
    },
    {
      num: '03',
      icon: 'repeat',
      color: '#9b74a8',
      bg: 'rgba(155, 116, 168, 0.12)',
      title: t('exchange'),
      desc: t('exchangeDesc'),
    },
    {
      num: '04',
      icon: 'handshake',
      color: '#5f8cab',
      bg: 'rgba(95, 140, 171, 0.12)',
      title: t('buy'),
      desc: t('buyDes'),
    },
  ];

  const dockItems = [
    { id: 'top', num: '01', label: t('home') },
    { id: 'inventory', num: '02', label: t('cars') },
    { id: 'services', num: '03', label: t('service') || 'Services' },
    { id: 'about', num: '04', label: t('about') },
    { id: 'team', num: '05', label: t('team') },
    { id: 'contact', num: '06', label: t('contact') },
  ];

  const firstContact = contacts[0] || null;
  const weekdayHours = firstContact?.weekdays || t('working_hours') || '08:00 AM – 05:00 PM';
  const fridayHours = firstContact?.friday || t('friday_hours') || '08:00 AM – 12:00 PM';

  return (
    <>
      {/* Fixed 3px Gradient Scroll Progress Bar */}
      <div className="nk-progress-bar" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />

      <Header isSpa activeSection={activeSection} onNavigateSection={scrollToSection} />

      <main>
        {/* ================================================================
            01. EDITORIAL HERO
           ================================================================ */}
        <section id="top" className={styles.hero}>
          <div className="nk-container">
            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <span className="nk-eyebrow">
                  <span className="nk-eyebrow-dot" />
                  {t('location_address')} • {t('vehicle')}
                </span>
                <h1 className={styles.heroTitle}>
                  {t('hero_lead')}
                  <span>{t('hero_accent')}</span>
                </h1>
                <p className={styles.heroSubtitle}>{t('chooseDesc')}</p>

                <div className={styles.heroActions}>
                  <button
                    type="button"
                    className="nk-btn nk-btn-primary"
                    onClick={() => scrollToSection('inventory')}
                  >
                    <span>{t('browse')}</span>
                    <Icon name="arrow-right" size={16} />
                  </button>
                  <button
                    type="button"
                    className="nk-btn nk-btn-outline"
                    onClick={() => scrollToSection('contact')}
                  >
                    <span>{t('contact')}</span>
                  </button>
                </div>

                <button
                  type="button"
                  className={styles.scrollHint}
                  onClick={() => scrollToSection('inventory')}
                >
                  <span className={styles.mousePill}>
                    <span className={`${styles.mouseDot} nk-scroll-dot`} />
                  </span>
                  <span>SCROLL TO EXPLORE</span>
                </button>
              </div>

              <div className={styles.heroShowcase}>
                <div className={styles.showcaseCard}>
                  {carouselSlides.length > 0 ? (
                    <Swiper
                      modules={[Autoplay, Pagination]}
                      slidesPerView={1}
                      loop={carouselSlides.length > 1}
                      autoplay={motionPaused ? false : { delay: 4800, disableOnInteraction: false }}
                      pagination={carouselSlides.length > 1 ? { clickable: true } : false}
                      className="nk-swiper"
                    >
                      {carouselSlides.map((slide, index) => (
                        <SwiperSlide key={slide.id || index}>
                          <img
                            className={styles.showcasePhoto}
                            src={getImageUrl(slide.image)}
                            alt={slide.title || 'Featured Vehicle'}
                            fetchPriority={index === 0 ? 'high' : 'auto'}
                          />
                          <div className={styles.floatingOffer}>
                            <div>
                              <div className={styles.floatingOfferTitle}>
                                <bdi>{slide.title}</bdi> <bdi>{slide.model}</bdi>
                              </div>
                              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
                                {t('arrival')}
                              </div>
                            </div>
                            <strong className={styles.floatingOfferPrice} dir="ltr">
                              {getCurrencySymbol(slide.currency)}
                              {parseInt(slide.price, 10).toLocaleString()}
                            </strong>
                          </div>
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  ) : (
                    <img src="/img/hero-bg.jpg" alt="Niazi Khpalwak Motors" className={styles.showcasePhoto} />
                  )}
                </div>

                <div className={styles.heroPills}>
                  <span className={styles.heroPill}>
                    <strong>300+</strong> {t('vehicles_available') || 'Vehicles'}
                  </span>
                  <span className={styles.heroPill}>
                    <strong>1,000+</strong> {t('cars_sold') || 'Sold'}
                  </span>
                  <span className={styles.heroPill}>
                    <strong>900+</strong> {t('happy_clients') || 'Happy Clients'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            02. INTERACTIVE SPA INVENTORY EXPLORER
           ================================================================ */}
        <section id="inventory" className="nk-section">
          <div className="nk-container">
            <div className="nk-section-head">
              <span className="nk-eyebrow">
                <span className="nk-chapter-num">01 / 05</span>
                <span>•</span>
                <span>{t('vehicle')}</span>
              </span>
              <h2 className="nk-section-title">
                {t('available')} <span className="nk-gradient-text">({filteredVehicles.length})</span>
              </h2>
              <p className="nk-section-desc">{t('provide')}</p>
            </div>

            {/* Glass Filter & Search Bar */}
            <div className={styles.filterShell}>
              <div className={styles.filterTop}>
                <div className={styles.categoryTabs} role="group" aria-label="Vehicle category">
                  {[
                    { key: 'all', count: allVehicles.length || cars.all?.length || 0 },
                    { key: 'container', count: cars.container?.length || 0 },
                    { key: 'licensed', count: cars.licensed?.length || 0 },
                  ].map(({ key, count }) => (
                    <button
                      key={key}
                      type="button"
                      className={`${styles.catBtn} ${activeCategory === key ? styles.isActive : ''}`}
                      onClick={() => {
                        setActiveCategory(key);
                        setVisibleCount(9);
                      }}
                    >
                      <span>{t(`${key}_cars`)}</span>
                      {!loading && <span className={styles.catCount}>{count}</span>}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <select
                    className="nk-select"
                    aria-label={t('sort_by') || 'Sort'}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{ width: 'auto', minWidth: 160, height: 40 }}
                  >
                    <option value="">{t('sort_by') || 'Sort By'}: {t('default') || 'Default'}</option>
                    <option value="price-low">{t('price_low_to_high') || 'Price: Low to High'}</option>
                    <option value="price-high">{t('price_high_to_low') || 'Price: High to Low'}</option>
                  </select>
                </div>
              </div>

              <div className={styles.filterGrid}>
                <input
                  className="nk-input"
                  type="text"
                  placeholder={t('search_placeholder') || 'Search brand, model, year...'}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setVisibleCount(9);
                  }}
                />
                <select className="nk-select" name="brand" value={filters.brand} onChange={handleFilterChange}>
                  <option value="">{t('brand') || 'Brand'}</option>
                  {getUniqueValues('manufacturer').map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                <select className="nk-select" name="model" value={filters.model} onChange={handleFilterChange}>
                  <option value="">{t('model') || 'Model'}</option>
                  {filteredModels.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <select className="nk-select" name="year" value={filters.year} onChange={handleFilterChange}>
                  <option value="">{t('year') || 'Year'}</option>
                  {getUniqueValues('year').map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="nk-btn nk-btn-outline"
                  style={{ height: 46, paddingInline: 16 }}
                  onClick={() => setShowAdvanced((p) => !p)}
                >
                  <Icon name="sliders" size={15} />
                  <span>{t('more_filters')}</span>
                </button>
              </div>

              {showAdvanced && (
                <div className={styles.filterExtra}>
                  <select className="nk-select" name="transmission" value={filters.transmission} onChange={handleFilterChange}>
                    <option value="">{t('transmission') || 'Transmission'}</option>
                    {getUniqueValues('transmission').map((tr) => (
                      <option key={tr} value={tr}>{tr}</option>
                    ))}
                  </select>
                  <select className="nk-select" name="fuelType" value={filters.fuelType} onChange={handleFilterChange}>
                    <option value="">{t('fuel_type') || 'Fuel Type'}</option>
                    {getUniqueValues('fuelType').map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                  <select className="nk-select" name="mileage" value={filters.mileage} onChange={handleFilterChange}>
                    <option value="">{t('mileage') || 'Mileage'}</option>
                    <option value="30000">30,000 km</option>
                    <option value="70000">70,000 km</option>
                    <option value="150000">150,000 km</option>
                    <option value="200000">200,000 km</option>
                  </select>
                  <input
                    className="nk-input"
                    type="number"
                    name="minPrice"
                    placeholder={t('min_price') || 'Min Price'}
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                  />
                  <input
                    className="nk-input"
                    type="number"
                    name="maxPrice"
                    placeholder={t('max_price') || 'Max Price'}
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                  />
                </div>
              )}

              {(activeFilterEntries.length > 0 || searchTerm) && (
                <div className={styles.chipsRow}>
                  {activeFilterEntries.map(([k, val]) => (
                    <span key={k} className={styles.chip}>
                      <span>{val}</span>
                      <button
                        type="button"
                        onClick={() => setFilters((prev) => ({ ...prev, [k]: '' }))}
                        aria-label={`Remove ${k}`}
                        style={{ color: '#a9d5ce', display: 'inline-flex' }}
                      >
                        <Icon name="x" size={13} />
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    className="nk-btn nk-btn-ghost"
                    style={{ padding: '5px 12px', fontSize: 12 }}
                    onClick={resetAllFilters}
                  >
                    {t('reset_filter') || 'Reset'}
                  </button>
                </div>
              )}
            </div>

            {/* Vehicle Cards Grid */}
            {loading ? (
              <div className="nk-car-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <VehicleCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="nk-card" style={{ textAlign: 'center', padding: 52 }}>
                <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--muted)', marginBottom: 16 }}>
                  {t('no_cars_match') || t('no_cars') || 'No vehicles match your filters.'}
                </p>
                <button type="button" className="nk-btn nk-btn-primary" onClick={resetAllFilters}>
                  {t('reset_filter') || 'Reset Filters'}
                </button>
              </div>
            ) : (
              <>
                <div className="nk-car-grid">
                  {filteredVehicles.slice(0, visibleCount).map((car) => (
                    <VehicleCard
                      key={car.id}
                      vehicle={car}
                      locale={locale}
                      badgeText={car.year ? String(car.year) : t('arrival')}
                      detailLabel={t('Detail')}
                      onSelect={setSelectedVehicle}
                    />
                  ))}
                </div>

                {visibleCount < filteredVehicles.length && (
                  <div style={{ textAlign: 'center', marginTop: 36 }}>
                    <button
                      type="button"
                      className="nk-btn nk-btn-outline"
                      onClick={() => setVisibleCount((c) => c + 9)}
                    >
                      <span>{t('browse')} ({filteredVehicles.length - visibleCount}+)</span>
                      <Icon name="chevron-down" size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* ================================================================
            03. SERVICES & APPROACH (4-Tab Editorial Section)
           ================================================================ */}
        <section id="services" className="nk-section">
          <div className="nk-container">
            <div className="nk-section-head">
              <span className="nk-eyebrow">
                <span className="nk-chapter-num">02 / 05</span>
                <span>•</span>
                <span>{t('service')}</span>
              </span>
              <h2 className="nk-section-title">
                {t('offer')} <span className="nk-gradient-text">—</span>
              </h2>
              <p className="nk-section-desc">{t('provide')}</p>
            </div>

            {/* 4-Tab Editorial Bar (like nabatcodes.com #approach) */}
            <div className={styles.approachTabs} role="tablist">
              {services.map((svc, idx) => (
                <button
                  key={svc.num}
                  type="button"
                  role="tab"
                  aria-selected={activeServiceIdx === idx}
                  className={`${styles.approachTab} ${activeServiceIdx === idx ? styles.isActive : ''}`}
                  onClick={() => setActiveServiceIdx(idx)}
                >
                  <span className="nk-chapter-num" style={{ color: svc.color }}>{svc.num}</span>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>{svc.title}</span>
                </button>
              ))}
            </div>

            <div className="nk-organic-card">
              <div className={styles.approachPanel}>
                <div>
                  <div
                    className={styles.serviceIcon}
                    style={{ background: services[activeServiceIdx].bg, color: services[activeServiceIdx].color }}
                  >
                    <Icon name={services[activeServiceIdx].icon} size={22} />
                  </div>
                  <h3 style={{ fontSize: 'clamp(24px, 2.8vw, 34px)', fontWeight: 600, marginBottom: 12 }}>
                    {services[activeServiceIdx].title}
                  </h3>
                  <p style={{ fontSize: 15.5, lineHeight: 1.8, color: 'var(--muted)' }}>
                    {services[activeServiceIdx].desc}
                  </p>
                </div>

                <div className={styles.serviceCards} style={{ marginTop: 0 }}>
                  {[t('trusted'), t('wide'), t('fair'), t('easyExchange')].map((point, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: 18,
                        borderRadius: 18,
                        background: 'rgba(245, 247, 248, 0.85)',
                        border: '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                      }}
                    >
                      <Icon name="check-circle" size={18} style={{ color: services[activeServiceIdx].color, marginTop: 2 }} />
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.55 }}>
                        {point}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            04. ABOUT & SHOWROOM VIDEO
           ================================================================ */}
        <section id="about" className="nk-section">
          <div className="nk-container">
            <div className={styles.aboutGrid}>
              <div>
                <span className="nk-eyebrow">
                  <span className="nk-chapter-num">03 / 05</span>
                  <span>•</span>
                  <span>{t('about')}</span>
                </span>
                <h2 className="nk-section-title">
                  {aboutData?.title || t('choose')}
                </h2>
                <p className="nk-section-desc" style={{ marginBottom: 16 }}>
                  {aboutData?.description || t('chooseDesc')}
                </p>

                <div className={styles.statsRow}>
                  <div className={styles.statTile}>
                    <div className={styles.statValue}>300+</div>
                    <div className={styles.statLabel}>{t('vehicles_available') || 'Vehicles'}</div>
                  </div>
                  <div className={styles.statTile}>
                    <div className={styles.statValue}>1,000+</div>
                    <div className={styles.statLabel}>{t('cars_sold') || 'Cars Sold'}</div>
                  </div>
                  <div className={styles.statTile}>
                    <div className={styles.statValue}>900+</div>
                    <div className={styles.statLabel}>{t('happy_clients') || 'Happy Clients'}</div>
                  </div>
                </div>
              </div>

              {chooseVideo?.videoPath ? (
                <div className={styles.videoCard}>
                  <video
                    ref={videoRef}
                    poster="/img/chooseus-video.png"
                    controls
                    preload="metadata"
                    onPlaying={() => setVideoPlaying(true)}
                    onPause={() => setVideoPlaying(false)}
                    onEnded={() => setVideoPlaying(false)}
                  >
                    <source src={getImageUrl(chooseVideo.videoPath)} type="video/mp4" />
                  </video>
                  {!videoPlaying && (
                    <button
                      type="button"
                      className={styles.playTrigger}
                      aria-label={t('play_video') || 'Play video'}
                      onClick={() => videoRef.current?.play()}
                    >
                      <Icon name="play" size={24} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="nk-organic-card">
                  <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
                    {t('our_experience') || 'Our Experience'}
                  </h3>
                  <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--muted)' }}>
                    {aboutData?.experience || t('about_description')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ================================================================
            05. TEAM & CUSTOMER VOICES
           ================================================================ */}
        <section id="team" className="nk-section">
          <div className="nk-container" style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>
            {teamMembers.length > 0 && (
              <div>
                <div className="nk-section-head">
                  <span className="nk-eyebrow">
                    <span className="nk-chapter-num">04 / 05</span>
                    <span>•</span>
                    <span>{t('meet_out_experts') || t('team')}</span>
                  </span>
                  <h2 className="nk-section-title">
                    {t('dedicated_team_of_professionals') || t('team')}
                  </h2>
                  <p className="nk-section-desc">{t('team_description')}</p>
                </div>

                <div className="nk-grid-4">
                  {teamMembers.map((member) => (
                    <article key={member.id} className={styles.teamCard}>
                      <div className={styles.teamPhoto}>
                        <img src={publicAssetUrl(member.image, '/img/about/team-1.jpg')} alt={member.name} loading="lazy" />
                      </div>
                      <div style={{ padding: 20, textAlign: 'center' }}>
                        <h3 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--ink)' }}>{member.name}</h3>
                        <p style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent)', marginTop: 3 }}>
                          {member.position}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
                          {member.facebook && (
                            <a href={normalizeUrl(member.facebook)} target="_blank" rel="noopener noreferrer" className="nk-car-cta" style={{ width: 32, height: 32 }}>
                              <Icon name="facebook" size={14} />
                            </a>
                          )}
                          {member.instagram && (
                            <a href={normalizeUrl(member.instagram)} target="_blank" rel="noopener noreferrer" className="nk-car-cta" style={{ width: 32, height: 32 }}>
                              <Icon name="instagram" size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {testimonials.length > 0 && (
              <div>
                <div className="nk-section-head nk-section-head-center">
                  <span className="nk-eyebrow">{t('Customer')}</span>
                  <h2 className="nk-section-title">{t('clientSay')}</h2>
                </div>

                <Swiper
                  modules={[Autoplay, Pagination]}
                  spaceBetween={22}
                  slidesPerView={3}
                  loop={testimonials.length > 3}
                  autoplay={motionPaused ? false : { delay: 5000, disableOnInteraction: false }}
                  pagination={{ clickable: true }}
                  breakpoints={{
                    0: { slidesPerView: 1 },
                    768: { slidesPerView: 2 },
                    1120: { slidesPerView: 3 },
                  }}
                  style={{ paddingBottom: 42 }}
                >
                  {testimonials.map((review) => {
                    const stars = Math.max(1, Math.min(5, Math.round(Number(review.rating) || 5)));
                    return (
                      <SwiperSlide key={review.id} style={{ height: 'auto' }}>
                        <div className={styles.reviewCard}>
                          <div style={{ display: 'flex', gap: 3, color: '#c98a26' }}>
                            {Array.from({ length: stars }).map((_, i) => (
                              <Icon key={i} name="star" size={15} />
                            ))}
                          </div>
                          <h4 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--ink)' }}>{review.title}</h4>
                          <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--muted)' }}>{review.message}</p>
                          <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--line-soft)', display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700 }}>
                            <span>{review.name}</span>
                            <span style={{ color: 'var(--muted)' }}>{review.year || ''}</span>
                          </div>
                        </div>
                      </SwiperSlide>
                    );
                  })}
                </Swiper>
              </div>
            )}
          </div>
        </section>

        {/* ================================================================
            06. CONTACT, MAP & MOBILE APPS
           ================================================================ */}
        <section id="contact" className="nk-section">
          <div className="nk-container" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
            <div className="nk-grid-2" style={{ alignItems: 'stretch' }}>
              <div className="nk-organic-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 24 }}>
                <div>
                  <span className="nk-eyebrow">
                    <span className="nk-chapter-num">05 / 05</span>
                    <span>•</span>
                    <span>{t('contact')}</span>
                  </span>
                  <h2 className="nk-section-title">
                    {t('lets_work_together') || 'Let’s find your next drive.'}
                  </h2>
                  <p className="nk-section-desc">{t('contact_description')}</p>
                </div>

                <div className="nk-spec-rows">
                  <div className="nk-spec-row">
                    <span>{t('weekdays') || 'Weekdays'}</span>
                    <span>{weekdayHours}</span>
                  </div>
                  <div className="nk-spec-row">
                    <span>{t('friday') || 'Friday'}</span>
                    <span>{fridayHours}</span>
                  </div>
                  {firstContact?.phone && (
                    <div className="nk-spec-row">
                      <span>{t('phone_label') || 'Phone'}</span>
                      <a href={`tel:${firstContact.phone}`} dir="ltr" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                        {firstContact.phone}
                      </a>
                    </div>
                  )}
                  {firstContact?.email && (
                    <div className="nk-spec-row">
                      <span>{t('email') || 'Email'}</span>
                      <a href={`mailto:${firstContact.email}`} style={{ color: 'var(--accent)', fontWeight: 700 }}>
                        {firstContact.email}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="nk-card" style={{ padding: 10, background: '#ffffff', backdropFilter: 'none', WebkitBackdropFilter: 'none', minWidth: 0 }}>
                <iframe
                  title="Google Map – Niazai Khpalwak Car Showroom"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3397.838162489427!2d65.75756717507305!3d31.61089404266507!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ed6714673b75161%3A0x9fe8375ec0afc643!2sNiazai%20khpalwak%20Car%20showroom!5e0!3m2!1sen!2s!4v1774637541607!5m2!1sen!2s"
                  width="100%"
                  height="380"
                  style={{ border: 0, borderRadius: 18, display: 'block', width: '100%' }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* App Download Cards */}
            <div className="nk-grid-2">
              <div className={styles.appCard}>
                <div>
                  <h4 style={{ fontSize: 19, fontWeight: 700, marginBottom: 6 }}>{t('downloadAppStore')}</h4>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)', marginBottom: 14 }}>{t('appStoreDesc')}</p>
                  <a href="https://apps.apple.com/us/app/niazikhpalwak/id6761908264" target="_blank" rel="noopener noreferrer">
                    <img src="/img/cta/appStore.png" alt="App Store" style={{ width: 130 }} loading="lazy" />
                  </a>
                </div>
                <img src="/img/cta/app.png" alt="" className={styles.appMockup} loading="lazy" />
              </div>

              <div className={styles.appCard}>
                <div>
                  <h4 style={{ fontSize: 19, fontWeight: 700, marginBottom: 6 }}>{t('downloadPlayStore')}</h4>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)', marginBottom: 14 }}>{t('playStoreDesc')}</p>
                  <a href="https://play.google.com/store/apps/details?id=com.niazi.khpalwak.motors&pcampaignid" target="_blank" rel="noopener noreferrer">
                    <img src="/img/cta/playStore.png" alt="Google Play" style={{ width: 130 }} loading="lazy" />
                  </a>
                </div>
                <img src="/img/cta/app.png" alt="" className={styles.appMockup} loading="lazy" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Frosted Bottom Chapter Dock */}
      <nav className="nk-dock-wrap" aria-label="Showroom chapters">
        <div className="nk-dock">
          {dockItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nk-dock-btn ${activeSection === item.id ? 'is-active' : ''}`}
              onClick={() => scrollToSection(item.id)}
            >
              <span className="nk-dock-num">{item.num}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Pause Motion Accessibility Control */}
      <button
        type="button"
        className="nk-motion-btn"
        onClick={() => setMotionPaused((p) => !p)}
      >
        {motionPaused ? 'Resume motion' : 'Pause motion'}
      </button>

      {/* Instant Zero-Reload Vehicle Details Modal */}
      {selectedVehicle && (
        <VehicleDetailModal
          vehicle={selectedVehicle}
          locale={locale}
          onClose={() => setSelectedVehicle(null)}
          onContact={() => scrollToSection('contact')}
        />
      )}

      <Footer isSpa onNavigateSection={scrollToSection} />
    </>
  );
}
