'use client';

import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ArrowRight,
  Sparkles,
  Car,
  KeyRound,
  Repeat,
  Handshake,
  ShieldCheck,
  Star,
  Play,
  Phone,
  Mail,
  Clock,
  Scale,
  X,
  Heart,
  ChevronDown,
  Rotate3d,
} from 'lucide-react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Tilt3D from '@/components/Tilt3D';
import { VehicleCard, VehicleCardSkeleton } from '@/components/VehicleCard';
import VehicleDetailModal from '@/components/VehicleDetailModal';
import SpotlightSearch from '@/components/SpotlightSearch';
import CompareModal from '@/components/CompareModal';
import { formatCurrency, getCurrencySymbol } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { fetchCached, getCachedSync } from '@/lib/clientCache';
import styles from './home.module.css';

// Load Three.js 3D Showroom dynamically on client for zero SSR overhead
const Showroom3DStage = dynamic(() => import('@/components/Showroom3DStage'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        borderRadius: 26,
        minHeight: 420,
        aspectRatio: '16 / 11',
        background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0b1120 75%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#94a3b8',
        fontWeight: 700,
        fontSize: 13,
      }}
    >
      Initializing 3D Showroom...
    </div>
  ),
});

const EMPTY_FILTERS = {
  brand: '',
  model: '',
  year: '',
  transmission: '',
  fuelType: '',
  mileage: '',
  steering: '',
  color: '',
};

export default function HomePage() {
  const { t } = useTranslation('common');
  const params = useParams();
  const locale = params?.locale || 'en';

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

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

  // Marketplace SPA Interactive State
  const [activeSection, setActiveSection] = useState('top');
  const [heroMode, setHeroMode] = useState('3d'); // '3d' | 'ads'
  const [activeCategory, setActiveCategory] = useState('all');
  const [heroQuery, setHeroQuery] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [maxBudget, setMaxBudget] = useState(0); // 0 = no limit
  const [sortBy, setSortBy] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  // Wishlist, Compare, Spotlight & Modals
  const [savedIds, setSavedIds] = useState([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [compareCars, setCompareCars] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const videoRef = useRef(null);

  // Load saved wishlist from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('nk_saved_cars');
      if (raw) setSavedIds(JSON.parse(raw));
    } catch {}
  }, []);

  const toggleSave = useCallback((id) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('nk_saved_cars', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleCompare = useCallback((vehicle) => {
    setCompareCars((prev) => {
      if (prev.some((c) => c.id === vehicle.id)) return prev.filter((c) => c.id !== vehicle.id);
      if (prev.length >= 3) return [...prev.slice(1), vehicle];
      return [...prev, vehicle];
    });
  }, []);

  // Fetch all datasets in parallel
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

  // Section scroll spy
  useEffect(() => {
    const ids = ['top', 'inventory', 'services', 'about', 'team', 'contact'];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0.05 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__nkLenis) {
      window.__nkLenis.scrollTo(el, { offset: -74 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveSection(id);
  }, []);

  const fullPool = useMemo(() => (allVehicles.length > 0 ? allVehicles : cars.all || []), [allVehicles, cars.all]);

  // Compute max price for live budget slider
  const maxCatalogPrice = useMemo(() => {
    const prices = fullPool.map((v) => Number(v.sellingPrice) || 0).filter((p) => p > 0 && p < 500000);
    return prices.length > 0 ? Math.ceil(Math.max(...prices) / 5000) * 5000 : 100000;
  }, [fullPool]);

  // Brand counts for quick marketplace brand strip
  const brandStats = useMemo(() => {
    const map = new Map();
    fullPool.forEach((v) => {
      if (!v.manufacturer) return;
      map.set(v.manufacturer, (map.get(v.manufacturer) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [fullPool]);

  const categoryPool = useMemo(() => {
    if (activeCategory === 'container') return cars.container || [];
    if (activeCategory === 'licensed') return cars.licensed || [];
    return fullPool;
  }, [activeCategory, cars, fullPool]);

  const getUnique = useCallback(
    (key) => [...new Set(fullPool.map((v) => v[key]).filter(Boolean))].sort(),
    [fullPool]
  );

  const filteredModels = useMemo(() => {
    if (!filters.brand) return getUnique('model');
    return [...new Set(fullPool.filter((v) => v.manufacturer === filters.brand).map((v) => v.model).filter(Boolean))].sort();
  }, [filters.brand, fullPool, getUnique]);

  // Smart filtering including natural language ("under 25000")
  const filteredVehicles = useMemo(() => {
    const raw = heroQuery.trim().toLowerCase();
    const underMatch = raw.match(/(?:under|below|<|max)\s*\$?(\d[\d,]*)/i);
    const parsedMax = underMatch ? Number(underMatch[1].replace(/,/g, '')) : null;
    const tokens = raw
      .replace(/(?:under|below|<|max)\s*\$?\d[\d,]*/gi, '')
      .split(/\s+/)
      .filter(Boolean);

    const list = categoryPool.filter((v) => {
      if (showSavedOnly && !savedIds.includes(v.id)) return false;
      if (parsedMax !== null && Number(v.sellingPrice || 0) > parsedMax) return false;
      if (maxBudget > 0 && Number(v.sellingPrice || 0) > maxBudget) return false;
      if (tokens.length > 0) {
        const hay = `${v.manufacturer || ''} ${v.model || ''} ${v.year || ''} ${v.fuelType || ''} ${v.transmission || ''} ${v.color || ''} ${v.category || ''}`.toLowerCase();
        if (!tokens.every((tok) => hay.includes(tok))) return false;
      }
      if (filters.brand && v.manufacturer !== filters.brand) return false;
      if (filters.model && v.model !== filters.model) return false;
      if (filters.year && Number(v.year) !== Number(filters.year)) return false;
      if (filters.transmission && v.transmission !== filters.transmission) return false;
      if (filters.fuelType && v.fuelType !== filters.fuelType) return false;
      if (filters.steering && v.steering !== filters.steering) return false;
      if (filters.color && v.color !== filters.color) return false;
      if (filters.mileage && v.mileage != null && Number(v.mileage) > Number(filters.mileage)) return false;
      return true;
    });

    if (sortBy === 'price-low') return [...list].sort((a, b) => (Number(a.sellingPrice) || 0) - (Number(b.sellingPrice) || 0));
    if (sortBy === 'price-high') return [...list].sort((a, b) => (Number(b.sellingPrice) || 0) - (Number(a.sellingPrice) || 0));
    return list;
  }, [categoryPool, heroQuery, filters, maxBudget, sortBy, showSavedOnly, savedIds]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => (name === 'brand' ? { ...prev, brand: value, model: '' } : { ...prev, [name]: value }));
    setVisibleCount(9);
  };

  const resetAll = () => {
    setFilters(EMPTY_FILTERS);
    setHeroQuery('');
    setMaxBudget(0);
    setSortBy('');
    setActiveCategory('all');
    setShowSavedOnly(false);
    setVisibleCount(9);
  };

  const tickerItems = useMemo(() => fullPool.slice(0, 12), [fullPool]);
  const firstContact = contacts[0] || null;

  const services = [
    { icon: Car, color: '#2563eb', bg: 'rgba(37, 99, 235, 0.1)', title: t('container'), desc: t('containerDesc') },
    { icon: KeyRound, color: '#059669', bg: 'rgba(5, 150, 105, 0.1)', title: t('document'), desc: t('documentDesc') },
    { icon: Repeat, color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.12)', title: t('exchange'), desc: t('exchangeDesc') },
    { icon: Handshake, color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)', title: t('buy'), desc: t('buyDes') },
  ];

  // Filter out obvious DB test placeholders if real reviews exist
  const cleanTestimonials = useMemo(() => {
    const filtered = testimonials.filter((r) => !(r.name === 'John' && r.title === 'Test'));
    return filtered.length > 0 ? filtered : testimonials;
  }, [testimonials]);

  const cleanTeam = useMemo(() => {
    const filtered = teamMembers.filter((m) => m.name !== 'Test');
    return filtered.length > 0 ? filtered : teamMembers;
  }, [teamMembers]);

  const firstSlice = filteredVehicles.slice(0, Math.min(6, visibleCount));
  const secondSlice = filteredVehicles.slice(6, visibleCount);

  return (
    <>
      {/* Hardware-Accelerated Framer Motion Scroll Progress */}
      <motion.div className="vm-scroll-progress" style={{ scaleX }} aria-hidden="true" />

      {/* Live Scrolling Car Ads Ticker */}
      {tickerItems.length > 0 && (
        <div className="vm-ticker">
          <div className="vm-ticker-inner">
            <span className="vm-ticker-badge">
              <span className="vm-ticker-pulse" />
              LIVE ADS
            </span>
            <div className="vm-ticker-viewport">
              <div className="vm-ticker-track">
                {[...tickerItems, ...tickerItems].map((car, idx) => (
                  <button
                    key={`${car.id}-${idx}`}
                    type="button"
                    className="vm-ticker-item"
                    onClick={() => setSelectedVehicle(car)}
                  >
                    <span>
                      {car.manufacturer} {car.model} {car.year}
                    </span>
                    <span className="vm-ticker-price" dir="ltr">
                      {car.sellingPrice
                        ? formatCurrency(car.sellingPrice, car.sellingPriceCurrency || car.baseCurrency)
                        : ''}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <Header
        isSpa
        activeSection={activeSection}
        onNavigateSection={scrollToSection}
        onOpenSearch={() => setSpotlightOpen(true)}
        savedCount={savedIds.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => {
          setShowSavedOnly((p) => !p);
          scrollToSection('inventory');
        }}
      />

      <main>
        {/* ================================================================
            HERO — 3D INTERACTIVE SHOWROOM + FEATURED ADS + SMART FINDER
           ================================================================ */}
        <section id="top" className={styles.hero}>
          <div className="vm-container">
            <div className={styles.heroGrid}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className={styles.heroLeft}
              >
                <span className={styles.livePill}>
                  <span className={styles.liveDot} />
                  <span>{t('location_address')} • {fullPool.length || 78} Verified Cars Live</span>
                </span>

                <h1 className={styles.heroTitle}>
                  {t('hero_lead')}{' '}
                  <span className="vm-grad-text">{t('hero_accent')}</span>
                </h1>

                <p className={styles.heroSub}>{t('provide')}</p>

                {/* Gemini-Style Smart Natural-Language Car Finder */}
                <form
                  className={styles.smartBar}
                  onSubmit={(e) => {
                    e.preventDefault();
                    scrollToSection('inventory');
                  }}
                >
                  <Search size={18} style={{ color: 'var(--vm-primary)', flexShrink: 0 }} />
                  <input
                    className={styles.smartInput}
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder='Try "Toyota", "Lexus", "Hybrid", or "under 25000"...'
                  />
                  <button type="submit" className="vm-btn vm-btn-primary" style={{ padding: '10px 18px', borderRadius: 12 }}>
                    <span>{t('search') || 'Find Cars'}</span>
                    <ArrowRight size={15} className="vm-flip-rtl" />
                  </button>
                </form>

                <div className={styles.smartChips}>
                  {['Toyota', 'Lexus', 'Honda', 'under 20000', 'under 40000'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className={styles.smartChip}
                      onClick={() => {
                        setHeroQuery(chip);
                        scrollToSection('inventory');
                      }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className={styles.trustStrip}>
                  <div className={styles.trustItem}>
                    <span className={styles.trustNum}>300+</span>
                    <span className={styles.trustLabel}>{t('vehicles_available') || 'Vehicles'}</span>
                  </div>
                  <div className={styles.trustItem}>
                    <span className={styles.trustNum}>1,000+</span>
                    <span className={styles.trustLabel}>{t('cars_sold') || 'Cars Sold'}</span>
                  </div>
                  <div className={styles.trustItem}>
                    <span className={styles.trustNum}>900+</span>
                    <span className={styles.trustLabel}>{t('happy_clients') || 'Happy Clients'}</span>
                  </div>
                </div>
              </motion.div>

              {/* Right Column: Interactive 3D Three.js Showroom OR Featured Ads Switcher */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className={styles.segTabs}>
                    <button
                      type="button"
                      className={`${styles.segBtn} ${heroMode === '3d' ? styles.isActive : ''}`}
                      onClick={() => setHeroMode('3d')}
                    >
                      {heroMode === '3d' && <motion.span layoutId="heroModeBg" className={styles.segActiveBg} />}
                      <Rotate3d size={14} />
                      <span>3D Interactive Studio</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.segBtn} ${heroMode === 'ads' ? styles.isActive : ''}`}
                      onClick={() => setHeroMode('ads')}
                    >
                      {heroMode === 'ads' && <motion.span layoutId="heroModeBg" className={styles.segActiveBg} />}
                      <Sparkles size={14} />
                      <span>Featured Ads</span>
                    </button>
                  </div>
                </div>

                {heroMode === '3d' ? (
                  <Showroom3DStage
                    featuredSlide={carouselSlides[0]}
                    onInspectFeatured={() => {
                      if (fullPool[0]) setSelectedVehicle(fullPool[0]);
                      else scrollToSection('inventory');
                    }}
                  />
                ) : (
                  <div className={styles.spotlightCard}>
                    {carouselSlides.length > 0 ? (
                      <Swiper
                        modules={[Autoplay, Pagination]}
                        slidesPerView={1}
                        loop={carouselSlides.length > 1}
                        autoplay={{ delay: 4500, disableOnInteraction: false }}
                        pagination={{ clickable: true }}
                        className="vm-swiper"
                      >
                        {carouselSlides.map((slide, idx) => (
                          <SwiperSlide key={slide.id || idx}>
                            <img
                              src={publicAssetUrl(slide.image, '/img/hero-bg.jpg')}
                              alt={slide.title || 'Featured Car Ad'}
                              className={styles.spotlightImg}
                            />
                            <div className={styles.spotlightOverlay} />
                            <div className={styles.spotlightTop}>
                              <span className="vm-badge vm-badge-blue">
                                <Sparkles size={11} /> FEATURED AD
                              </span>
                            </div>
                            <div className={styles.spotlightBottom}>
                              <div>
                                <div style={{ fontSize: 20, fontWeight: 800 }}>
                                  <bdi>{slide.title}</bdi> <bdi>{slide.model}</bdi>
                                </div>
                                <div style={{ fontSize: 24, fontWeight: 800, color: '#38bdf8' }} dir="ltr">
                                  {getCurrencySymbol(slide.currency)}
                                  {parseInt(slide.price, 10).toLocaleString()}
                                </div>
                              </div>
                              <button
                                type="button"
                                className="vm-btn vm-btn-primary"
                                onClick={() => scrollToSection('inventory')}
                              >
                                <span>{t('browse')}</span>
                                <ArrowRight size={14} className="vm-flip-rtl" />
                              </button>
                            </div>
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    ) : (
                      <img src="/img/hero-bg.jpg" alt="Showroom" className={styles.spotlightImg} />
                    )}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================================================================
            MARKETPLACE VEHICLE ADS & 3D CARD EXPLORER
           ================================================================ */}
        <section id="inventory" className="vm-section">
          <div className="vm-container">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 20 }}>
              <div>
                <span className="vm-eyebrow">
                  <Sparkles size={12} /> {t('vehicle') || 'Live Vehicle Ads'}
                </span>
                <h2 className="vm-section-title">
                  {showSavedOnly ? `Saved Vehicles (${filteredVehicles.length})` : `${t('available')} (${filteredVehicles.length})`}
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className={`vm-icon-btn ${viewMode === 'grid' ? '' : ''}`}
                  style={viewMode === 'grid' ? { background: 'var(--vm-ink)', color: '#fff', borderColor: 'var(--vm-ink)' } : undefined}
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  className="vm-icon-btn"
                  style={viewMode === 'list' ? { background: 'var(--vm-ink)', color: '#fff', borderColor: 'var(--vm-ink)' } : undefined}
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            {/* Interactive Brand Filter Strip with Live Counts */}
            {brandStats.length > 0 && (
              <div className={styles.brandBar}>
                <button
                  type="button"
                  className={`${styles.brandPill} ${!filters.brand ? styles.isActive : ''}`}
                  onClick={() => setFilters((p) => ({ ...p, brand: '', model: '' }))}
                >
                  <span>All Brands</span>
                  <span className={styles.brandCount}>{fullPool.length}</span>
                </button>
                {brandStats.map(([brand, count]) => (
                  <button
                    key={brand}
                    type="button"
                    className={`${styles.brandPill} ${filters.brand === brand ? styles.isActive : ''}`}
                    onClick={() => setFilters((p) => ({ ...p, brand: p.brand === brand ? '' : brand, model: '' }))}
                  >
                    <span>{brand}</span>
                    <span className={styles.brandCount}>{count}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Pro Marketplace Filter Controls */}
            <div className={styles.controlsShell} style={{ marginTop: 12 }}>
              <div className={styles.controlsTop}>
                <div className={styles.segTabs} role="group" aria-label="Category">
                  {[
                    { key: 'all', count: fullPool.length },
                    { key: 'container', count: cars.container?.length || 0 },
                    { key: 'licensed', count: cars.licensed?.length || 0 },
                  ].map(({ key, count }) => (
                    <button
                      key={key}
                      type="button"
                      className={`${styles.segBtn} ${activeCategory === key ? styles.isActive : ''}`}
                      onClick={() => {
                        setActiveCategory(key);
                        setVisibleCount(9);
                      }}
                    >
                      {activeCategory === key && (
                        <motion.span layoutId="catPillBg" className={styles.segActiveBg} transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
                      )}
                      <span>{t(`${key}_cars`)}</span>
                      <span style={{ opacity: 0.72, fontSize: 11 }}>({count})</span>
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <select
                    className="vm-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{ width: 'auto', minWidth: 168, height: 38 }}
                  >
                    <option value="">{t('sort_by')}: {t('default')}</option>
                    <option value="price-low">{t('price_low_to_high')}</option>
                    <option value="price-high">{t('price_high_to_low')}</option>
                  </select>
                  <button
                    type="button"
                    className="vm-btn vm-btn-outline"
                    style={{ height: 38, paddingInline: 14, fontSize: 12.5 }}
                    onClick={() => setShowAdvanced((p) => !p)}
                  >
                    <SlidersHorizontal size={14} />
                    <span>{t('more_filters')}</span>
                  </button>
                </div>
              </div>

              <div className={styles.filtersRow}>
                <select className="vm-select" name="brand" value={filters.brand} onChange={handleFilterChange}>
                  <option value="">{t('brand')}</option>
                  {getUnique('manufacturer').map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <select className="vm-select" name="model" value={filters.model} onChange={handleFilterChange}>
                  <option value="">{t('model')}</option>
                  {filteredModels.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <select className="vm-select" name="year" value={filters.year} onChange={handleFilterChange}>
                  <option value="">{t('year')}</option>
                  {getUnique('year').map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <div className={styles.budgetBox}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 700 }}>
                    <span style={{ color: 'var(--vm-subtle)' }}>Max Budget</span>
                    <strong style={{ color: 'var(--vm-primary)' }} dir="ltr">
                      {maxBudget > 0 ? `$${maxBudget.toLocaleString()}` : 'Any'}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={maxCatalogPrice}
                    step={2500}
                    value={maxBudget}
                    onChange={(e) => {
                      setMaxBudget(Number(e.target.value));
                      setVisibleCount(9);
                    }}
                    style={{ width: '100%', accentColor: 'var(--vm-primary)', cursor: 'pointer' }}
                  />
                </div>
                {(heroQuery || maxBudget > 0 || showSavedOnly || Object.values(filters).some(Boolean)) && (
                  <button type="button" className="vm-btn vm-btn-ghost" style={{ height: 44 }} onClick={resetAll}>
                    <X size={14} /> {t('reset_filter') || 'Reset'}
                  </button>
                )}
              </div>

              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div className={styles.extraFilters}>
                      <select className="vm-select" name="transmission" value={filters.transmission} onChange={handleFilterChange}>
                        <option value="">{t('transmission')}</option>
                        {getUnique('transmission').map((tr) => <option key={tr} value={tr}>{tr}</option>)}
                      </select>
                      <select className="vm-select" name="fuelType" value={filters.fuelType} onChange={handleFilterChange}>
                        <option value="">{t('fuel_type')}</option>
                        {getUnique('fuelType').map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                      <select className="vm-select" name="mileage" value={filters.mileage} onChange={handleFilterChange}>
                        <option value="">{t('mileage')}</option>
                        <option value="30000">30,000 km</option>
                        <option value="70000">70,000 km</option>
                        <option value="150000">150,000 km</option>
                        <option value="200000">200,000 km</option>
                      </select>
                      <select className="vm-select" name="color" value={filters.color} onChange={handleFilterChange}>
                        <option value="">{t('colors')}</option>
                        {getUnique('color').map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Live Vehicle Ads Grid */}
            {loading ? (
              <div className="vm-ad-grid">
                {Array.from({ length: 6 }).map((_, idx) => <VehicleCardSkeleton key={idx} />)}
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="vm-card" style={{ textAlign: 'center', padding: 52 }}>
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 10 }}>
                  {t('no_cars_match') || t('no_cars') || 'No matching vehicle ads.'}
                </h3>
                <button type="button" className="vm-btn vm-btn-primary" onClick={resetAll}>
                  {t('reset_filter') || 'Reset All Filters'}
                </button>
              </div>
            ) : (
              <>
                <motion.div layout className={viewMode === 'list' ? 'vm-ad-list' : 'vm-ad-grid'}>
                  <AnimatePresence mode="popLayout">
                    {firstSlice.map((car) => (
                      <VehicleCard
                        key={car.id}
                        vehicle={car}
                        locale={locale}
                        viewMode={viewMode}
                        badgeText={car.year ? String(car.year) : t('arrival')}
                        detailLabel={t('Detail')}
                        onSelect={setSelectedVehicle}
                        isSaved={savedIds.includes(car.id)}
                        onToggleSave={toggleSave}
                        isCompared={compareCars.some((c) => c.id === car.id)}
                        onToggleCompare={toggleCompare}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>

                {/* Promotional Marketplace Ad Banner (Mid-Feed) */}
                <Tilt3D maxTilt={3} className={styles.promoBanner}>
                  <div>
                    <span className="vm-badge vm-badge-emerald" style={{ marginBottom: 10 }}>
                      <ShieldCheck size={12} /> INSTANT SHOWROOM VALUATION
                    </span>
                    <h3 style={{ fontSize: 'clamp(22px, 2.8vw, 30px)', fontWeight: 800, color: '#ffffff', marginBottom: 6 }}>
                      {t('exchange')} &amp; {t('buy')}
                    </h3>
                    <p style={{ fontSize: 14.5, color: '#cbd5e1', maxWidth: '52ch' }}>
                      {t('buyDes')}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="vm-btn"
                    style={{ background: '#ffffff', color: '#0f172a', padding: '13px 24px', fontSize: 14 }}
                    onClick={() => scrollToSection('contact')}
                  >
                    <Phone size={15} />
                    <span>{t('contact_dealer') || 'Contact Showroom'}</span>
                  </button>
                </Tilt3D>

                {secondSlice.length > 0 && (
                  <motion.div layout className={viewMode === 'list' ? 'vm-ad-list' : 'vm-ad-grid'}>
                    <AnimatePresence mode="popLayout">
                      {secondSlice.map((car) => (
                        <VehicleCard
                          key={car.id}
                          vehicle={car}
                          locale={locale}
                          viewMode={viewMode}
                          badgeText={car.year ? String(car.year) : t('arrival')}
                          detailLabel={t('Detail')}
                          onSelect={setSelectedVehicle}
                          isSaved={savedIds.includes(car.id)}
                          onToggleSave={toggleSave}
                          isCompared={compareCars.some((c) => c.id === car.id)}
                          onToggleCompare={toggleCompare}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}

                {visibleCount < filteredVehicles.length && (
                  <div style={{ textAlign: 'center', marginTop: 34 }}>
                    <button
                      type="button"
                      className="vm-btn vm-btn-outline"
                      style={{ padding: '12px 26px' }}
                      onClick={() => setVisibleCount((c) => c + 9)}
                    >
                      <span>Load More Ads ({filteredVehicles.length - visibleCount} remaining)</span>
                      <ChevronDown size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* ================================================================
            3D SERVICES SHOWCASE
           ================================================================ */}
        <section id="services" className="vm-section" style={{ background: '#ffffff', borderBlock: '1px solid var(--vm-line)' }}>
          <div className="vm-container">
            <div style={{ textAlign: 'center', maxWidth: 640, marginInline: 'auto', marginBottom: 40 }}>
              <span className="vm-eyebrow">{t('service')}</span>
              <h2 className="vm-section-title" style={{ marginBottom: 10 }}>{t('offer')}</h2>
              <p style={{ fontSize: 15, color: 'var(--vm-muted)' }}>{t('provide')}</p>
            </div>

            <div className="vm-grid-4">
              {services.map((svc, idx) => {
                const SvcIcon = svc.icon;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: idx * 0.08 }}
                  >
                    <Tilt3D className="vm-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 14,
                          background: svc.bg,
                          color: svc.color,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <SvcIcon size={22} />
                      </div>
                      <h3 style={{ fontSize: 17.5, fontWeight: 800, color: 'var(--vm-ink)' }}>{svc.title}</h3>
                      <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--vm-muted)' }}>{svc.desc}</p>
                    </Tilt3D>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            ABOUT & SHOWROOM VIDEO
           ================================================================ */}
        <section id="about" className="vm-section">
          <div className="vm-container">
            <div className="vm-grid-2" style={{ alignItems: 'center', gap: 40 }}>
              <div>
                <span className="vm-eyebrow">{t('about')}</span>
                <h2 className="vm-section-title" style={{ marginBottom: 14 }}>{aboutData?.title || t('choose')}</h2>
                <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--vm-muted)', marginBottom: 22 }}>
                  {aboutData?.description || t('chooseDesc')}
                </p>

                <div className="vm-grid-2" style={{ gap: 12 }}>
                  {[t('trusted'), t('wide'), t('fair'), t('easyExchange')].map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        padding: 14,
                        borderRadius: 14,
                        background: '#ffffff',
                        border: '1px solid var(--vm-line)',
                        fontSize: 13.5,
                        fontWeight: 700,
                      }}
                    >
                      <ShieldCheck size={17} style={{ color: 'var(--vm-emerald)', flexShrink: 0, marginTop: 2 }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {chooseVideo?.videoPath && (
                <Tilt3D maxTilt={4} className={styles.videoBox}>
                  <video
                    ref={videoRef}
                    poster="/img/chooseus-video.png"
                    controls
                    preload="metadata"
                    onPlaying={() => setVideoPlaying(true)}
                    onPause={() => setVideoPlaying(false)}
                    onEnded={() => setVideoPlaying(false)}
                  >
                    <source src={publicAssetUrl(chooseVideo.videoPath, '')} type="video/mp4" />
                  </video>
                  {!videoPlaying && (
                    <button
                      type="button"
                      className={styles.videoPlayBtn}
                      aria-label={t('play_video') || 'Play video'}
                      onClick={() => videoRef.current?.play()}
                    >
                      <Play size={26} fill="currentColor" />
                    </button>
                  )}
                </Tilt3D>
              )}
            </div>
          </div>
        </section>

        {/* ================================================================
            TEAM & CUSTOMER REVIEWS
           ================================================================ */}
        <section id="team" className="vm-section" style={{ background: '#ffffff', borderBlock: '1px solid var(--vm-line)' }}>
          <div className="vm-container" style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
            {cleanTeam.length > 0 && (
              <div>
                <div style={{ textAlign: 'center', maxWidth: 600, marginInline: 'auto', marginBottom: 34 }}>
                  <span className="vm-eyebrow">{t('meet_out_experts') || t('team')}</span>
                  <h2 className="vm-section-title">{t('dedicated_team_of_professionals') || t('team')}</h2>
                </div>
                <div className="vm-grid-4">
                  {cleanTeam.map((member) => (
                    <Tilt3D key={member.id} maxTilt={5} className="vm-card" style={{ padding: 0, overflow: 'hidden' }}>
                      <div style={{ aspectRatio: '1 / 1', overflow: 'hidden', background: 'var(--vm-surface-soft)' }}>
                        <img
                          src={publicAssetUrl(member.image, '/img/about/team-1.jpg')}
                          alt={member.name}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%' }}
                        />
                      </div>
                      <div style={{ padding: 18, textAlign: 'center' }}>
                        <h3 style={{ fontSize: 16.5, fontWeight: 800 }}>{member.name}</h3>
                        <p style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--vm-primary)', marginTop: 2 }}>
                          {member.position}
                        </p>
                      </div>
                    </Tilt3D>
                  ))}
                </div>
              </div>
            )}

            {cleanTestimonials.length > 0 && (
              <div>
                <div style={{ textAlign: 'center', maxWidth: 600, marginInline: 'auto', marginBottom: 34 }}>
                  <span className="vm-eyebrow">{t('Customer')}</span>
                  <h2 className="vm-section-title">{t('clientSay')}</h2>
                </div>
                <Swiper
                  modules={[Autoplay, Pagination]}
                  spaceBetween={20}
                  slidesPerView={3}
                  loop={cleanTestimonials.length > 3}
                  autoplay={{ delay: 5000, disableOnInteraction: false }}
                  pagination={{ clickable: true }}
                  breakpoints={{ 0: { slidesPerView: 1 }, 768: { slidesPerView: 2 }, 1120: { slidesPerView: 3 } }}
                  style={{ paddingBottom: 40 }}
                >
                  {cleanTestimonials.map((review) => {
                    const stars = Math.max(1, Math.min(5, Math.round(Number(review.rating) || 5)));
                    return (
                      <SwiperSlide key={review.id} style={{ height: 'auto' }}>
                        <div className="vm-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
                          <div style={{ display: 'flex', gap: 3, color: '#f59e0b' }}>
                            {Array.from({ length: stars }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}
                          </div>
                          <h4 style={{ fontSize: 16, fontWeight: 800 }}>{review.title}</h4>
                          <p style={{ fontSize: 14, lineHeight: 1.72, color: 'var(--vm-muted)' }}>{review.message}</p>
                          <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--vm-line)', display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700 }}>
                            <span>{review.name}</span>
                            <span style={{ color: 'var(--vm-subtle)' }}>{review.year || ''}</span>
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
            CONTACT, SHOWROOM MAP & MOBILE APPS
           ================================================================ */}
        <section id="contact" className="vm-section">
          <div className="vm-container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div className="vm-grid-2" style={{ alignItems: 'stretch' }}>
              <div className="vm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 22 }}>
                <div>
                  <span className="vm-eyebrow">{t('contact')}</span>
                  <h2 className="vm-section-title" style={{ marginBottom: 10 }}>{t('lets_work_together')}</h2>
                  <p style={{ fontSize: 15, color: 'var(--vm-muted)' }}>{t('contact_description')}</p>
                </div>

                <div>
                  <div className="vm-spec-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Clock size={15} style={{ color: 'var(--vm-primary)' }} /> {t('weekdays')}</span>
                    <span>{firstContact?.weekdays || t('working_hours')}</span>
                  </div>
                  <div className="vm-spec-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Clock size={15} style={{ color: 'var(--vm-primary)' }} /> {t('friday')}</span>
                    <span>{firstContact?.friday || t('friday_hours')}</span>
                  </div>
                  {firstContact?.phone && (
                    <div className="vm-spec-row">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Phone size={15} style={{ color: 'var(--vm-primary)' }} /> {t('phone_label')}</span>
                      <a href={`tel:${firstContact.phone}`} dir="ltr" style={{ color: 'var(--vm-primary)', fontWeight: 800 }}>
                        {firstContact.phone}
                      </a>
                    </div>
                  )}
                  {firstContact?.email && (
                    <div className="vm-spec-row">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Mail size={15} style={{ color: 'var(--vm-primary)' }} /> {t('email')}</span>
                      <a href={`mailto:${firstContact.email}`} style={{ color: 'var(--vm-primary)', fontWeight: 800 }}>
                        {firstContact.email}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid var(--vm-line)', borderRadius: 20, padding: 10, boxShadow: 'var(--vm-shadow-sm)' }}>
                <iframe
                  title="Google Map – Niazai Khpalwak Car Showroom"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3397.838162489427!2d65.75756717507305!3d31.61089404266507!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ed6714673b75161%3A0x9fe8375ec0afc643!2sNiazai%20khpalwak%20Car%20showroom!5e0!3m2!1sen!2s!4v1774637541607!5m2!1sen!2s"
                  width="100%"
                  height="380"
                  style={{ border: 0, borderRadius: 14, display: 'block', width: '100%' }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Mobile App Download Cards */}
            <div className="vm-grid-2">
              <Tilt3D maxTilt={4} className={styles.appCard}>
                <div>
                  <h4 style={{ fontSize: 19, fontWeight: 800, marginBottom: 6 }}>{t('downloadAppStore')}</h4>
                  <p style={{ fontSize: 13.5, color: 'var(--vm-muted)', marginBottom: 14 }}>{t('appStoreDesc')}</p>
                  <a href="https://apps.apple.com/us/app/niazikhpalwak/id6761908264" target="_blank" rel="noopener noreferrer">
                    <img src="/img/cta/appStore.png" alt="App Store" style={{ width: 130 }} loading="lazy" />
                  </a>
                </div>
                <img src="/img/cta/app.png" alt="" style={{ width: 82 }} loading="lazy" />
              </Tilt3D>

              <Tilt3D maxTilt={4} className={styles.appCard}>
                <div>
                  <h4 style={{ fontSize: 19, fontWeight: 800, marginBottom: 6 }}>{t('downloadPlayStore')}</h4>
                  <p style={{ fontSize: 13.5, color: 'var(--vm-muted)', marginBottom: 14 }}>{t('playStoreDesc')}</p>
                  <a href="https://play.google.com/store/apps/details?id=com.niazi.khpalwak.motors&pcampaignid" target="_blank" rel="noopener noreferrer">
                    <img src="/img/cta/playStore.png" alt="Google Play" style={{ width: 130, borderRadius: 8 }} loading="lazy" />
                  </a>
                </div>
                <img src="/img/cta/app.png" alt="" style={{ width: 82 }} loading="lazy" />
              </Tilt3D>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Side-by-Side Comparison Tray */}
      <AnimatePresence>
        {compareCars.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="vm-compare-tray"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, color: '#38bdf8' }}>
                <Scale size={15} /> Compare ({compareCars.length}/3):
              </span>
              {compareCars.map((c) => (
                <span
                  key={c.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.1)',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  <span>{c.manufacturer} {c.model}</span>
                  <button type="button" onClick={() => toggleCompare(c)} style={{ color: '#94a3b8', display: 'inline-flex' }}>
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="vm-btn vm-btn-primary" style={{ padding: '8px 16px', fontSize: 12.5 }} onClick={() => setCompareOpen(true)}>
                Compare Now
              </button>
              <button
                type="button"
                onClick={() => setCompareCars([])}
                style={{ padding: '8px 10px', color: '#94a3b8', fontSize: 12, fontWeight: 700 }}
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instant ⌘K Spotlight Car Finder */}
      <SpotlightSearch
        open={spotlightOpen}
        vehicles={fullPool}
        onClose={() => setSpotlightOpen(false)}
        onSelectVehicle={setSelectedVehicle}
      />

      {/* Side-by-Side Comparison Modal */}
      <CompareModal
        open={compareOpen}
        cars={compareCars}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareCars((prev) => prev.filter((c) => c.id !== id))}
        onInspect={setSelectedVehicle}
      />

      {/* Zero-Reload Fullscreen Car Ad Inspector */}
      <AnimatePresence>
        {selectedVehicle && (
          <VehicleDetailModal
            vehicle={selectedVehicle}
            locale={locale}
            onClose={() => setSelectedVehicle(null)}
            onContact={() => scrollToSection('contact')}
            isSaved={savedIds.includes(selectedVehicle.id)}
            onToggleSave={toggleSave}
            isCompared={compareCars.some((c) => c.id === selectedVehicle.id)}
            onToggleCompare={toggleCompare}
          />
        )}
      </AnimatePresence>

      <Footer isSpa onNavigateSection={scrollToSection} />
    </>
  );
}
