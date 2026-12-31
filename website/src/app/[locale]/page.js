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
  MapPin,
  MessageCircle,
  Scale,
  X,
  ChevronDown,
  Quote,
  Award,
  Smartphone,
} from 'lucide-react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Tilt3D from '@/components/Tilt3D';
import { Icon } from '@/components/Icons';
import { VehicleCard, VehicleCardSkeleton } from '@/components/VehicleCard';
import VehicleDetailModal from '@/components/VehicleDetailModal';
import SpotlightSearch from '@/components/SpotlightSearch';
import CompareModal from '@/components/CompareModal';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { fetchCached, getCachedSync } from '@/lib/clientCache';
import { getSpaText } from '@/lib/spaStrings';
import styles from './home.module.css';

const Showroom3DStage = dynamic(() => import('@/components/Showroom3DStage'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        borderRadius: 30,
        minHeight: 495,
        background: 'radial-gradient(circle at 50% 28%, #101f44 0%, #070d1e 70%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#94a3b8',
        fontWeight: 700,
        fontSize: 13,
      }}
    >
      Loading 3D Showroom...
    </div>
  ),
});

const Section3DShapes = dynamic(() => import('@/components/Section3DShapes'), { ssr: false });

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

const normalizeUrl = (url) => {
  if (!url || url === '#') return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
};

const cleanCopy = (text) =>
  String(text || '')
    .replace(/Niazai/g, 'Niazi')
    .replace(/Niazay/g, 'Niazi')
    .replace(/Luxes/g, 'Lexus')
    .replace(/niazaikhpalwak\.com/g, 'niazikhpalwak.com');

export default function HomePage() {
  const { t } = useTranslation('common');
  const params = useParams();
  const locale = params?.locale || 'en';
  const ui = getSpaText(locale);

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

  const [activeSection, setActiveSection] = useState('top');
  const [activeCategory, setActiveCategory] = useState('all');
  const [heroQuery, setHeroQuery] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [maxBudget, setMaxBudget] = useState(0);
  const [sortBy, setSortBy] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  const [savedIds, setSavedIds] = useState([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [compareCars, setCompareCars] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const videoRef = useRef(null);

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

  const maxCatalogPrice = useMemo(() => {
    const prices = fullPool.map((v) => Number(v.sellingPrice) || 0).filter((p) => p > 0 && p < 300000);
    return prices.length > 0 ? Math.ceil(Math.max(...prices) / 5000) * 5000 : 100000;
  }, [fullPool]);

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
  const whatsappNumber = (firstContact?.phone || '+93700000000').replace(/[^0-9]/g, '');

  const services = [
    {
      icon: Car,
      color: '#2563eb',
      bg: 'rgba(37, 99, 235, 0.1)',
      title: t('container'),
      desc: t('containerDesc'),
      action: () => {
        if ((cars.container?.length || 0) > 0) setActiveCategory('container');
        scrollToSection('inventory');
      },
    },
    {
      icon: KeyRound,
      color: '#059669',
      bg: 'rgba(5, 150, 105, 0.1)',
      title: t('document'),
      desc: t('documentDesc'),
      action: () => {
        setActiveCategory('licensed');
        scrollToSection('inventory');
      },
    },
    {
      icon: Repeat,
      color: '#0ea5e9',
      bg: 'rgba(14, 165, 233, 0.12)',
      title: t('exchange'),
      desc: t('exchangeDesc'),
      action: () => scrollToSection('contact'),
    },
    {
      icon: Handshake,
      color: '#d97706',
      bg: 'rgba(217, 119, 6, 0.12)',
      title: t('buy'),
      desc: t('buyDes'),
      action: () => scrollToSection('contact'),
    },
  ];

  const cleanTeam = useMemo(() => {
    const filtered = teamMembers.filter((m) => m.name && m.name.toLowerCase() !== 'test');
    return filtered.length > 0 ? filtered : teamMembers;
  }, [teamMembers]);

  const ownerNames = useMemo(() => new Set(cleanTeam.map((m) => m.name?.toLowerCase())), [cleanTeam]);

  const cleanTestimonials = useMemo(() => {
    const filtered = testimonials.filter(
      (r) => !(r.name === 'John' && r.title === 'Test') && !ownerNames.has(r.name?.toLowerCase())
    );
    return filtered.length > 0 ? filtered : testimonials.filter((r) => !(r.name === 'John' && r.title === 'Test'));
  }, [testimonials, ownerNames]);

  // Dynamic category tabs (only show categories that have cars, plus All)
  const categoryTabs = useMemo(() => {
    const list = [{ key: 'all', count: fullPool.length }];
    if ((cars.container?.length || 0) > 0) list.push({ key: 'container', count: cars.container.length });
    if ((cars.licensed?.length || 0) > 0) list.push({ key: 'licensed', count: cars.licensed.length });
    return list;
  }, [fullPool.length, cars.container, cars.licensed]);

  // Quick chips matched 1:1 to real database brands + price tiers
  const quickChips = useMemo(() => {
    const realBrands = brandStats.slice(0, 3).map(([b]) => ({ label: b, query: b }));
    return [
      ...realBrands,
      { label: ui.under20k, query: 'under 20000' },
      { label: ui.under40k, query: 'under 40000' },
    ];
  }, [brandStats, ui.under20k, ui.under40k]);

  const firstSlice = filteredVehicles.slice(0, Math.min(6, visibleCount));
  const secondSlice = filteredVehicles.slice(6, visibleCount);

  return (
    <>
      <motion.div className="vm-scroll-progress" style={{ scaleX }} aria-hidden="true" />

      {/* Live Scrolling Car Ads Ticker (with smooth fade mask & bidi isolation) */}
      {tickerItems.length > 0 && (
        <div className="vm-ticker">
          <div className="vm-ticker-inner">
            <span className="vm-ticker-badge">
              <span className="vm-ticker-pulse" />
              {ui.liveAds}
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
                      <bdi>{car.manufacturer}</bdi> <bdi>{car.model}</bdi> <bdi dir="ltr">{car.year}</bdi>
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
            HERO — FULL-WIDTH PANORAMIC 3D SHOWROOM + FLOATING SMART FINDER
           ================================================================ */}
        <section id="top" className={styles.hero}>
          <div className="vm-container">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className={styles.heroTopBar}
            >
              <div className={styles.heroHeadlineCol}>
                <span className={styles.livePill}>
                  <span className={styles.liveDot} />
                  <span>
                    {t('location_address')} • <bdi dir="ltr">{fullPool.length || 78}</bdi> {ui.verifiedLive}
                  </span>
                </span>
                <h1 className={styles.heroTitle}>
                  {t('hero_lead')}{' '}
                  <span className="vm-grad-text">{t('hero_accent')}</span>
                </h1>
              </div>

              <div className={styles.trustStrip}>
                <div className={styles.trustItem}>
                  <span className={styles.trustNum} dir="ltr">{fullPool.length || 78}+</span>
                  <span className={styles.trustLabel}>{t('vehicles_available') || 'Available Now'}</span>
                </div>
                <div className={styles.trustItem}>
                  <span className={styles.trustNum} dir="ltr">1,000+</span>
                  <span className={styles.trustLabel}>{t('cars_sold') || 'Cars Sold'}</span>
                </div>
                <div className={styles.trustItem}>
                  <span className={styles.trustNum} dir="ltr">900+</span>
                  <span className={styles.trustLabel}>{t('happy_clients') || 'Happy Clients'}</span>
                </div>
              </div>
            </motion.div>

            {/* Full-Width Panoramic 3D Orbital Showroom Slider */}
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <Showroom3DStage
                vehicles={fullPool}
                carouselSlides={carouselSlides}
                onSelectVehicle={setSelectedVehicle}
                onBrowseInventory={() => scrollToSection('inventory')}
                locale={locale}
                detailLabel={t('Detail')}
              />
            </motion.div>

            {/* Floating Smart Natural-Language Car Finder */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className={styles.heroSearchWrap}
            >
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
                  placeholder={ui.smartPlaceholder}
                />
                <button type="submit" className="vm-btn vm-btn-primary" style={{ padding: '10px 20px', borderRadius: 12 }}>
                  <span>{ui.searchBtn}</span>
                  <ArrowRight size={15} className="vm-flip-rtl" />
                </button>
              </form>

              <div className={styles.smartChips}>
                {quickChips.map((chip) => (
                  <button
                    key={chip.query}
                    type="button"
                    className={styles.smartChip}
                    onClick={() => {
                      setHeroQuery(chip.query);
                      scrollToSection('inventory');
                    }}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================
            MARKETPLACE VEHICLE ADS & 3D CARD EXPLORER
           ================================================================ */}
        <section id="inventory" className="vm-section">
          <div className="vm-container">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 18 }}>
              <div>
                <span className="vm-eyebrow">
                  <Sparkles size={12} /> {t('vehicle') || 'Live Vehicle Ads'}
                </span>
                <h2 className="vm-section-title">
                  {showSavedOnly ? ui.savedVehicles : t('available')}{' '}
                  <span style={{ color: 'var(--vm-primary)' }} dir="ltr">({filteredVehicles.length})</span>
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="vm-icon-btn"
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
                  <span>{ui.allBrands}</span>
                  <span className={styles.brandCount} dir="ltr">{fullPool.length}</span>
                </button>
                {brandStats.map(([brand, count]) => (
                  <button
                    key={brand}
                    type="button"
                    className={`${styles.brandPill} ${filters.brand === brand ? styles.isActive : ''}`}
                    onClick={() => setFilters((p) => ({ ...p, brand: p.brand === brand ? '' : brand, model: '' }))}
                  >
                    <span>{brand}</span>
                    <span className={styles.brandCount} dir="ltr">{count}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Marketplace Filter Controls */}
            <div className={styles.controlsShell} style={{ marginTop: 12 }}>
              <div className={styles.controlsTop}>
                <div className={styles.segTabs} role="group" aria-label="Category">
                  {categoryTabs.map(({ key, count }) => (
                    <button
                      key={key}
                      type="button"
                      className={`${styles.segBtn} ${activeCategory === key ? styles.isActive : ''}`}
                      style={activeCategory === key ? { background: 'var(--vm-ink)', color: '#ffffff' } : undefined}
                      onClick={() => {
                        setActiveCategory(key);
                        setVisibleCount(9);
                      }}
                    >
                      <span>{t(`${key}_cars`)}</span>
                      <span style={{ opacity: 0.72, fontSize: 11 }} dir="ltr">({count})</span>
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
                    <span style={{ color: 'var(--vm-subtle)' }}>{ui.maxBudget} (USD)</span>
                    <strong style={{ color: 'var(--vm-primary)' }} dir="ltr">
                      {maxBudget > 0 ? `$${maxBudget.toLocaleString()}` : ui.anyBudget}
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

                {/* Mid-Feed 3D Promotional Trade-In Banner (with crisp 3-step process strip) */}
                <Tilt3D maxTilt={2.5} className={styles.promoBanner} style={{ overflow: 'hidden' }}>
                  <Section3DShapes />
                  <div style={{ position: 'relative', zIndex: 2, flex: '1 1 320px' }}>
                    <span className="vm-badge vm-badge-emerald" style={{ marginBottom: 10 }}>
                      <ShieldCheck size={12} /> {ui.valuationBadge}
                    </span>
                    <h3 style={{ fontSize: 'clamp(22px, 2.8vw, 30px)', fontWeight: 800, color: '#ffffff', marginBottom: 6 }}>
                      {t('exchange')} &amp; {t('buy')}
                    </h3>
                    <p style={{ fontSize: 14.5, color: '#cbd5e1', maxWidth: '50ch', marginBottom: 16 }}>
                      {t('buyDes')}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      {[ui.step1, ui.step2, ui.step3].map((step) => (
                        <span
                          key={step}
                          style={{
                            padding: '6px 13px',
                            borderRadius: 999,
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.16)',
                            fontSize: 12,
                            fontWeight: 700,
                            color: '#e0f2fe',
                          }}
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="vm-btn"
                      style={{ background: '#ffffff', color: '#0f172a', padding: '13px 24px', fontSize: 14 }}
                      onClick={() => scrollToSection('contact')}
                    >
                      <Phone size={15} />
                      <span>{t('contact_dealer') || ui.callNowBtn}</span>
                    </button>
                  </div>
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
                      <span>
                        {ui.loadMore} (<bdi dir="ltr">{filteredVehicles.length - visibleCount}</bdi> {ui.remaining})
                      </span>
                      <ChevronDown size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* ================================================================
            INTERACTIVE 3D SERVICES SHOWCASE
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
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: idx * 0.07 }}
                  >
                    <Tilt3D
                      className="vm-card"
                      style={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        onClick={svc.action}
                        style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}
                      >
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
                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: 10,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 13,
                            fontWeight: 800,
                            color: svc.color,
                          }}
                        >
                          <span>{ui.exploreService}</span>
                          <ArrowRight size={14} className="vm-flip-rtl" />
                        </div>
                      </div>
                    </Tilt3D>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            ABOUT & SHOWROOM VIDEO (Clean single play trigger, clean copy)
           ================================================================ */}
        <section id="about" className="vm-section">
          <div className="vm-container">
            <div className="vm-grid-2" style={{ alignItems: 'center', gap: 40 }}>
              <div>
                <span className="vm-eyebrow">{t('about')}</span>
                <h2 className="vm-section-title" style={{ marginBottom: 14 }}>
                  {cleanCopy(aboutData?.title || t('choose'))}
                </h2>
                <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--vm-muted)', marginBottom: 22 }}>
                  {cleanCopy(aboutData?.description || t('chooseDesc'))}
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
                <div className={styles.videoBox}>
                  <video
                    ref={videoRef}
                    poster="/img/chooseus-video.png"
                    controls={videoPlaying}
                    preload="metadata"
                    playsInline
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
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ================================================================
            TEAM (Adaptive Founder Spotlight for 1 member / Balanced Grid for 2+)
            & SYMMETRICAL 5-STAR CUSTOMER REVIEWS
           ================================================================ */}
        <section id="team" className="vm-section" style={{ background: '#ffffff', borderBlock: '1px solid var(--vm-line)' }}>
          <div className="vm-container" style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
            {cleanTeam.length > 0 && (
              <div>
                <div style={{ textAlign: 'center', maxWidth: 620, marginInline: 'auto', marginBottom: 34 }}>
                  <span className="vm-eyebrow">{t('meet_out_experts') || t('team')}</span>
                  <h2 className="vm-section-title">{t('dedicated_team_of_professionals') || t('team')}</h2>
                </div>

                {cleanTeam.length === 1 ? (
                  /* Flagship Centered Founder Spotlight (zero dead whitespace!) */
                  <div style={{ maxWidth: 860, marginInline: 'auto' }}>
                    <Tilt3D maxTilt={3} className="vm-card" style={{ padding: 0, overflow: 'hidden' }}>
                      <div className="vm-grid-2" style={{ gap: 0, alignItems: 'stretch' }}>
                        <div style={{ minHeight: 320, background: 'var(--vm-surface-soft)', overflow: 'hidden' }}>
                          <img
                            src={publicAssetUrl(cleanTeam[0].image, '/img/about/team-1.jpg')}
                            alt={cleanTeam[0].name}
                            loading="lazy"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%' }}
                          />
                        </div>
                        <div style={{ padding: 'clamp(24px, 3vw, 38px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
                          <span className="vm-eyebrow" style={{ alignSelf: 'flex-start', marginBottom: 0 }}>
                            <Award size={13} /> {ui.founderBadge}
                          </span>
                          <div>
                            <h3 style={{ fontSize: 26, fontWeight: 800, color: 'var(--vm-ink)' }}>{cleanTeam[0].name}</h3>
                            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--vm-primary)', marginTop: 2 }}>
                              {cleanTeam[0].position}
                            </p>
                          </div>
                          <p style={{ fontSize: 15, lineHeight: 1.78, color: 'var(--vm-muted)' }}>
                            {cleanTeam[0].description || ui.founderQuote}
                          </p>
                          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                            {normalizeUrl(cleanTeam[0].facebook) && (
                              <a href={normalizeUrl(cleanTeam[0].facebook)} target="_blank" rel="noopener noreferrer" className="vm-icon-btn" style={{ width: 38, paddingInline: 0 }}>
                                <Icon name="facebook" size={15} />
                              </a>
                            )}
                            {normalizeUrl(cleanTeam[0].instagram) && (
                              <a href={normalizeUrl(cleanTeam[0].instagram)} target="_blank" rel="noopener noreferrer" className="vm-icon-btn" style={{ width: 38, paddingInline: 0 }}>
                                <Icon name="instagram" size={15} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </Tilt3D>
                  </div>
                ) : (
                  <div
                    className={
                      cleanTeam.length === 2
                        ? 'vm-grid-2'
                        : cleanTeam.length === 3
                        ? 'vm-grid-3'
                        : 'vm-grid-4'
                    }
                    style={cleanTeam.length === 2 ? { maxWidth: 760, marginInline: 'auto' } : undefined}
                  >
                    {cleanTeam.map((member) => (
                      <Tilt3D key={member.id} maxTilt={4} className="vm-card" style={{ padding: 0, overflow: 'hidden' }}>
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
                )}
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
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            {/* Symmetrical 5-Star Track */}
                            <div style={{ display: 'flex', gap: 3 }}>
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  size={15}
                                  fill={i < stars ? '#f59e0b' : 'none'}
                                  color={i < stars ? '#f59e0b' : '#cbd5e1'}
                                />
                              ))}
                            </div>
                            <Quote size={18} style={{ color: 'var(--vm-line-strong)' }} />
                          </div>
                          <h4 style={{ fontSize: 16, fontWeight: 800 }}>{review.title}</h4>
                          <p style={{ fontSize: 14, lineHeight: 1.72, color: 'var(--vm-muted)' }}>{review.message}</p>
                          <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--vm-line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, fontWeight: 700 }}>
                            <span>{review.name}</span>
                            <span className="vm-badge vm-badge-emerald" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                              {ui.verifiedBuyer}
                            </span>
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
            CONTACT (WhatsApp + Call + Social Channels + Address) & BRANDED APPS
           ================================================================ */}
        <section id="contact" className="vm-section">
          <div className="vm-container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div className="vm-grid-2" style={{ alignItems: 'stretch' }}>
              <div className="vm-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
                <div>
                  <span className="vm-eyebrow">{t('contact')}</span>
                  <h2 className="vm-section-title" style={{ marginBottom: 10 }}>{t('lets_work_together')}</h2>
                  <p style={{ fontSize: 15, color: 'var(--vm-muted)' }}>{t('contact_description')}</p>
                </div>

                <div>
                  <div className="vm-spec-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <MapPin size={15} style={{ color: 'var(--vm-primary)' }} /> {t('address')}
                    </span>
                    <span>{firstContact?.address || t('location_address')}</span>
                  </div>
                  <div className="vm-spec-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <Clock size={15} style={{ color: 'var(--vm-primary)' }} /> {t('weekdays')}
                    </span>
                    <span dir="ltr">{firstContact?.weekdays || t('working_hours')}</span>
                  </div>
                  <div className="vm-spec-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <Clock size={15} style={{ color: 'var(--vm-primary)' }} /> {t('friday')}
                    </span>
                    <span dir="ltr">{firstContact?.friday || t('friday_hours')}</span>
                  </div>
                  {firstContact?.phone && (
                    <div className="vm-spec-row">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                        <Phone size={15} style={{ color: 'var(--vm-primary)' }} /> {t('phone_label')}
                      </span>
                      <a href={`tel:${firstContact.phone}`} dir="ltr" style={{ color: 'var(--vm-primary)', fontWeight: 800 }}>
                        {firstContact.phone}
                      </a>
                    </div>
                  )}
                  {firstContact?.email && (
                    <div className="vm-spec-row">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                        <Mail size={15} style={{ color: 'var(--vm-primary)' }} /> {t('email')}
                      </span>
                      <a href={`mailto:${cleanCopy(firstContact.email)}`} style={{ color: 'var(--vm-primary)', fontWeight: 800 }}>
                        {cleanCopy(firstContact.email)}
                      </a>
                    </div>
                  )}
                </div>

                {/* Direct WhatsApp + Call + Social Actions */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vm-btn"
                    style={{ background: '#059669', color: '#ffffff', flex: '1 1 160px' }}
                  >
                    <MessageCircle size={16} />
                    <span>{ui.whatsappBtn}</span>
                  </a>
                  {firstContact?.phone && (
                    <a
                      href={`tel:${firstContact.phone}`}
                      className="vm-btn vm-btn-primary"
                      style={{ flex: '1 1 140px' }}
                    >
                      <Phone size={15} />
                      <span>{ui.callNowBtn}</span>
                    </a>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 12, borderTop: '1px solid var(--vm-line)' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--vm-subtle)' }}>{ui.followUs}</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[
                      { href: normalizeUrl(firstContact?.facebook), icon: 'facebook', label: 'Facebook' },
                      { href: normalizeUrl(firstContact?.x), icon: 'tiktok', label: 'TikTok' },
                      { href: normalizeUrl(firstContact?.instagram), icon: 'instagram', label: 'Instagram' },
                      { href: normalizeUrl(firstContact?.youtube), icon: 'youtube', label: 'YouTube' },
                    ]
                      .filter((s) => s.href)
                      .map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className="vm-icon-btn"
                          style={{ width: 36, height: 36, paddingInline: 0 }}
                        >
                          <Icon name={s.icon} size={15} />
                        </a>
                      ))}
                  </div>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid var(--vm-line)', borderRadius: 20, padding: 10, boxShadow: 'var(--vm-shadow-sm)', overflow: 'hidden', minWidth: 0 }}>
                <iframe
                  title="Google Map – Niazi Khpalwak Car Showroom"
                  src="https://maps.google.com/maps?q=31.610894,65.757567&z=16&output=embed"
                  width="100%"
                  height="430"
                  style={{ border: 0, borderRadius: 14, display: 'block', width: '100%' }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Modern Branded Mobile App Download Banner (Unified Dark Navy + Cobalt UI) */}
            <Tilt3D
              maxTilt={2}
              style={{
                borderRadius: 24,
                padding: 'clamp(26px, 3.5vw, 40px)',
                background: 'linear-gradient(125deg, #0b1120 0%, #172554 55%, #1e40af 100%)',
                color: '#ffffff',
                boxShadow: '0 22px 58px rgba(15, 23, 42, 0.18)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <div style={{ maxWidth: 580 }}>
                <span className="vm-badge vm-badge-blue" style={{ marginBottom: 12 }}>
                  <Smartphone size={12} /> iOS &amp; Android
                </span>
                <h3 style={{ fontSize: 'clamp(22px, 2.8vw, 32px)', fontWeight: 800, color: '#ffffff', marginBottom: 8 }}>
                  {ui.appBrandTitle}
                </h3>
                <p style={{ fontSize: 14.5, color: '#cbd5e1', lineHeight: 1.7, marginBottom: 20 }}>
                  {t('appStoreDesc')} {t('playStoreDesc')}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                  <a
                    href="https://apps.apple.com/us/app/niazikhpalwak/id6761908264"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 18px',
                      borderRadius: 14,
                      background: '#ffffff',
                      color: '#0f172a',
                      fontWeight: 800,
                      fontSize: 13.5,
                    }}
                  >
                    <img src="/img/cta/appStore.png" alt="App Store" style={{ height: 28, width: 'auto', objectFit: 'contain' }} loading="lazy" />
                  </a>
                  <a
                    href="https://play.google.com/store/apps/details?id=com.niazi.khpalwak.motors&pcampaignid"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 18px',
                      borderRadius: 14,
                      background: '#ffffff',
                      color: '#0f172a',
                      fontWeight: 800,
                      fontSize: 13.5,
                    }}
                  >
                    <img src="/img/cta/playStore.png" alt="Google Play" style={{ height: 28, width: 'auto', objectFit: 'contain' }} loading="lazy" />
                  </a>
                </div>
              </div>

              {/* Branded CSS Mobile Phone Preview Frame */}
              <div
                style={{
                  width: 210,
                  borderRadius: 28,
                  padding: 12,
                  background: '#0f172a',
                  border: '2px solid rgba(148, 163, 184, 0.3)',
                  boxShadow: '0 24px 48px rgba(0,0,0,0.45)',
                  flexShrink: 0,
                }}
              >
                <div style={{ width: 48, height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.2)', margin: '0 auto 10px' }} />
                <div style={{ background: '#ffffff', borderRadius: 18, padding: 12, color: '#0f172a' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <img src="/img/NiazaiKhapalwak.jpeg" alt="" style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }} />
                    <span style={{ fontSize: 11, fontWeight: 800 }}>Niazi Khpalwak</span>
                  </div>
                  <div style={{ borderRadius: 10, overflow: 'hidden', aspectRatio: '16 / 10', background: '#0b1120', marginBottom: 8 }}>
                    <img
                      src={carouselSlides[0] ? publicAssetUrl(carouselSlides[0].image, '/img/hero-bg.jpg') : '/img/hero-bg.jpg'}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 800 }}>{ui.appBrandSub}</div>
                  <div style={{ fontSize: 10, color: '#2563eb', fontWeight: 700, marginTop: 2 }} dir="ltr">
                    {fullPool.length || 78}+ Live Vehicles
                  </div>
                </div>
              </div>
            </Tilt3D>
          </div>
        </section>
      </main>

      {/* Floating Centered Side-by-Side Comparison Tray */}
      <AnimatePresence>
        {compareCars.length > 0 && (
          <div className="vm-compare-tray-wrap">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="vm-compare-tray"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, color: '#38bdf8' }}>
                  <Scale size={15} /> {ui.compare} (<span dir="ltr">{compareCars.length}/3</span>):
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
                    <span><bdi>{c.manufacturer}</bdi> <bdi>{c.model}</bdi></span>
                    <button type="button" onClick={() => toggleCompare(c)} style={{ color: '#94a3b8', display: 'inline-flex' }}>
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="vm-btn vm-btn-primary" style={{ padding: '8px 16px', fontSize: 12.5 }} onClick={() => setCompareOpen(true)}>
                  {ui.compareNow}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareCars([])}
                  style={{ padding: '8px 10px', color: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                >
                  {ui.clear}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SpotlightSearch
        open={spotlightOpen}
        vehicles={fullPool}
        onClose={() => setSpotlightOpen(false)}
        onSelectVehicle={setSelectedVehicle}
      />

      <CompareModal
        open={compareOpen}
        cars={compareCars}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareCars((prev) => prev.filter((c) => c.id !== id))}
        onInspect={setSelectedVehicle}
      />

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
