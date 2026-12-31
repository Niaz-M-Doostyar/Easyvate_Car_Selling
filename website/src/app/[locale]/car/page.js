'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Icon } from '@/components/Icons';
import { VehicleCard, VehicleCardSkeleton } from '@/components/VehicleCard';
import { fetchCached, getCachedSync } from '@/lib/clientCache';
import { getSpaText } from '@/lib/spaStrings';
import { isVehicleLicensed, isVehicleNonLicensed } from '@/utils/vehicleLicense';

const EMPTY_FILTERS = {
  brand: '',
  model: '',
  licenseStatus: '',
  bodyStyle: '',
  year: '',
  transmission: '',
  mileage: '',
  fuelType: '',
  steering: '',
  color: '',
  minPrice: '',
  maxPrice: '',
};

export default function CarPage() {
  const { t } = useTranslation('common');
  const params = useParams();
  const locale = params?.locale || 'en';
  const ui = getSpaText(locale);
  const router = useRouter();
  const searchParams = useSearchParams();

  const cachedVehicles = getCachedSync('/api/vehicles');
  const [vehicles, setVehicles] = useState(() => cachedVehicles?.vehicles || []);
  const [loading, setLoading] = useState(!cachedVehicles);

  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [sortBy, setSortBy] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const initial = {
      brand: searchParams.get('brand') || '',
      model: searchParams.get('model') || '',
      licenseStatus: searchParams.get('license') || '',
      bodyStyle: searchParams.get('bodyStyle') || '',
      year: searchParams.get('year') || '',
      transmission: searchParams.get('transmission') || '',
      mileage: searchParams.get('mileage') || '',
      fuelType: searchParams.get('fuelType') || '',
      steering: searchParams.get('steering') || '',
      color: searchParams.get('color') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
    };
    setDraftFilters(initial);
    setAppliedFilters(initial);
    setSearchTerm(searchParams.get('q') || '');
    setCurrentPage(1);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetchCached('/api/vehicles', 60_000)
      .then((data) => {
        if (!active) return;
        setVehicles(data?.vehicles || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const getUniqueValues = (key) => {
    const values = vehicles.map((v) => v[key]).filter(Boolean);
    return [...new Set(values)].sort();
  };

  const filteredModels = useMemo(() => {
    if (!draftFilters.brand) return getUniqueValues('model');
    return [
      ...new Set(
        vehicles
          .filter((v) => v.manufacturer === draftFilters.brand)
          .map((v) => v.model)
          .filter(Boolean)
      ),
    ].sort();
  }, [draftFilters.brand, vehicles]);

  const filteredVehicles = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesSearch =
        !searchLower ||
        v.manufacturer?.toLowerCase().includes(searchLower) ||
        v.model?.toLowerCase().includes(searchLower) ||
        v.category?.toLowerCase().includes(searchLower) ||
        String(v.year || '').includes(searchLower);

      const matchesBrand = !appliedFilters.brand || v.manufacturer === appliedFilters.brand;
      const matchesModel = !appliedFilters.model || v.model === appliedFilters.model;
      const matchesLicense =
        !appliedFilters.licenseStatus ||
        (appliedFilters.licenseStatus === 'licensed' && isVehicleLicensed(v)) ||
        (appliedFilters.licenseStatus === 'nonLicensed' && isVehicleNonLicensed(v));
      const matchesBodyStyle = !appliedFilters.bodyStyle || v.category === appliedFilters.bodyStyle;
      const matchesYear = !appliedFilters.year || Number(v.year) === Number(appliedFilters.year);
      const matchesTransmission = !appliedFilters.transmission || v.transmission === appliedFilters.transmission;
      const matchesFuelType = !appliedFilters.fuelType || v.fuelType === appliedFilters.fuelType;
      const matchesSteering = !appliedFilters.steering || v.steering === appliedFilters.steering;
      const matchesColor = !appliedFilters.color || v.color === appliedFilters.color;

      const mileageVal = appliedFilters.mileage ? Number(appliedFilters.mileage) : null;
      const matchesMileage = mileageVal === null || (v.mileage != null && Number(v.mileage) <= mileageVal);

      const minPrice = appliedFilters.minPrice ? Number(appliedFilters.minPrice) : null;
      const maxPrice = appliedFilters.maxPrice ? Number(appliedFilters.maxPrice) : null;
      const matchesMinPrice = minPrice === null || (v.sellingPrice != null && Number(v.sellingPrice) >= minPrice);
      const matchesMaxPrice = maxPrice === null || (v.sellingPrice != null && Number(v.sellingPrice) <= maxPrice);

      return (
        matchesSearch &&
        matchesBrand &&
        matchesModel &&
        matchesLicense &&
        matchesBodyStyle &&
        matchesYear &&
        matchesTransmission &&
        matchesFuelType &&
        matchesSteering &&
        matchesColor &&
        matchesMileage &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    });
  }, [vehicles, searchTerm, appliedFilters]);

  const sortedVehicles = useMemo(() => {
    const sorted = [...filteredVehicles];
    if (sortBy === 'price-low-to-high') {
      sorted.sort((a, b) => (Number(a.sellingPrice) || 0) - (Number(b.sellingPrice) || 0));
    } else if (sortBy === 'price-high-to-low') {
      sorted.sort((a, b) => (Number(b.sellingPrice) || 0) - (Number(a.sellingPrice) || 0));
    }
    return sorted;
  }, [filteredVehicles, sortBy]);

  const totalPages = Math.ceil(sortedVehicles.length / itemsPerPage);
  const paginatedVehicles = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedVehicles.slice(start, start + itemsPerPage);
  }, [sortedVehicles, currentPage, itemsPerPage]);

  const handleDraftChange = (e) => {
    const { name, value } = e.target;
    setDraftFilters((prev) => (name === 'brand' ? { ...prev, brand: value, model: '' } : { ...prev, [name]: value }));
  };

  const applyFilters = () => {
    setAppliedFilters(draftFilters);
    setCurrentPage(1);
    setShowMobileFilters(false);
  };

  const removeSingleFilter = (key) => {
    const next = { ...appliedFilters, [key]: '' };
    if (key === 'brand') next.model = '';
    setDraftFilters(next);
    setAppliedFilters(next);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setSearchTerm('');
    setCurrentPage(1);
    router.push(`/${locale}/car`);
  };

  const activeFilterEntries = Object.entries(appliedFilters).filter(([, val]) => Boolean(val));

  return (
    <>
      <Header />

      {/* Page Banner */}
      <section className="nk-page-banner">
        <div className="nk-container nk-page-banner-inner">
          <h1>{t('car_listing') || 'Car Listing'}</h1>
          <nav className="nk-breadcrumb" aria-label="Breadcrumb">
            <Link href={`/${locale}`}>
              <Icon name="home" size={14} /> {t('home')}
            </Link>
            <span>/</span>
            <span className="nk-breadcrumb-current">{t('car_listing') || 'Car Listing'}</span>
          </nav>
        </div>
      </section>

      <main className="nk-section">
        <div className="nk-container">
          {/* Mobile Filter Toggle */}
          <div className="nk-mobile-filter-bar">
            <button
              type="button"
              className="nk-btn nk-btn-primary"
              onClick={() => setShowMobileFilters((prev) => !prev)}
            >
              <Icon name="sliders" size={16} />
              <span>{t('car_filter') || 'Car Filter'}</span>
              {activeFilterEntries.length > 0 && (
                <span style={{ color: 'var(--gold)' }}>({activeFilterEntries.length})</span>
              )}
            </button>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--muted)' }}>
              {sortedVehicles.length} {t('cars')}
            </span>
          </div>

          <div className="nk-inventory-layout">
            {/* Sidebar */}
            <aside className={`nk-filter-card ${showMobileFilters ? '' : 'is-collapsed-mobile'}`}>
              <div>
                <div className="nk-filter-heading" style={{ marginBottom: 10 }}>
                  <span>{t('car_search') || 'Car Search'}</span>
                </div>
                <div className="nk-search-box">
                  <input
                    className="nk-input"
                    type="text"
                    placeholder={t('search_placeholder') || 'Search brand, model, year...'}
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  <span className="nk-search-box-icon">
                    <Icon name="search" size={16} />
                  </span>
                </div>
              </div>

              <div>
                <div className="nk-filter-heading" style={{ marginBottom: 12 }}>
                  <span>{t('car_filter') || 'Car Filter'}</span>
                </div>
                <div className="nk-filter-fields">
                  <select className="nk-select" name="brand" value={draftFilters.brand} onChange={handleDraftChange}>
                    <option value="">{t('brand') || 'Select Brand'}</option>
                    {getUniqueValues('manufacturer').map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>

                  <select className="nk-select" name="model" value={draftFilters.model} onChange={handleDraftChange}>
                    <option value="">{t('model') || 'Select Model'}</option>
                    {filteredModels.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>

                  <select className="nk-select" name="licenseStatus" value={draftFilters.licenseStatus} onChange={handleDraftChange}>
                    <option value="">{ui.licenseCategory}: {t('all_cars')}</option>
                    <option value="licensed">{t('licensed_cars')}</option>
                    <option value="nonLicensed">{ui.nonLicensedCars}</option>
                  </select>

                  <select className="nk-select" name="bodyStyle" value={draftFilters.bodyStyle} onChange={handleDraftChange}>
                    <option value="">{t('body_style') || 'Body Style'}</option>
                    {getUniqueValues('category').map((bs) => (
                      <option key={bs} value={bs}>{bs}</option>
                    ))}
                  </select>

                  <select className="nk-select" name="year" value={draftFilters.year} onChange={handleDraftChange}>
                    <option value="">{t('year') || 'Year'}</option>
                    {getUniqueValues('year').map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>

                  <select className="nk-select" name="transmission" value={draftFilters.transmission} onChange={handleDraftChange}>
                    <option value="">{t('transmission') || 'Transmission'}</option>
                    {getUniqueValues('transmission').map((tr) => (
                      <option key={tr} value={tr}>{tr}</option>
                    ))}
                  </select>

                  <select className="nk-select" name="mileage" value={draftFilters.mileage} onChange={handleDraftChange}>
                    <option value="">{t('mileage') || 'Mileage (up to)'}</option>
                    <option value="10000">10,000 km</option>
                    <option value="30000">30,000 km</option>
                    <option value="70000">70,000 km</option>
                    <option value="150000">150,000 km</option>
                    <option value="200000">200,000 km</option>
                  </select>

                  <select className="nk-select" name="fuelType" value={draftFilters.fuelType} onChange={handleDraftChange}>
                    <option value="">{t('fuel_type') || 'Fuel Type'}</option>
                    {getUniqueValues('fuelType').map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>

                  <select className="nk-select" name="steering" value={draftFilters.steering} onChange={handleDraftChange}>
                    <option value="">{t('steering') || 'Steering'}</option>
                    {getUniqueValues('steering').map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>

                  <select className="nk-select" name="color" value={draftFilters.color} onChange={handleDraftChange}>
                    <option value="">{t('colors') || 'Colors'}</option>
                    {getUniqueValues('color').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <div className="nk-price-row">
                    <input
                      className="nk-input"
                      type="number"
                      name="minPrice"
                      placeholder={t('min_price') || 'Min'}
                      value={draftFilters.minPrice}
                      onChange={handleDraftChange}
                    />
                    <input
                      className="nk-input"
                      type="number"
                      name="maxPrice"
                      placeholder={t('max_price') || 'Max'}
                      value={draftFilters.maxPrice}
                      onChange={handleDraftChange}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button type="button" className="nk-btn nk-btn-primary" style={{ width: '100%' }} onClick={applyFilters}>
                  {t('apply_filter') || 'Apply Filter'}
                </button>
                <button type="button" className="nk-btn nk-btn-ghost" style={{ width: '100%' }} onClick={resetFilters}>
                  {t('reset_filter') || 'Reset Filter'}
                </button>
              </div>
            </aside>

            {/* Listing Results */}
            <div>
              <div className="nk-toolbar">
                <div className="nk-toolbar-group">
                  <span style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>
                    {loading ? t('loading_cars') : `${sortedVehicles.length} ${t('cars')}`}
                  </span>
                </div>

                <div className="nk-toolbar-group">
                  <span className="nk-toolbar-label">{t('show_on_page') || 'Show'}</span>
                  <select
                    className="nk-select"
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={9}>9</option>
                    <option value={15}>15</option>
                    <option value={21}>21</option>
                  </select>

                  <span className="nk-toolbar-label">{t('sort_by') || 'Sort'}</span>
                  <select
                    className="nk-select"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">{t('default') || 'Default'}</option>
                    <option value="price-low-to-high">{t('price_low_to_high') || 'Price: Low to High'}</option>
                    <option value="price-high-to-low">{t('price_high_to_low') || 'Price: High to Low'}</option>
                  </select>
                </div>
              </div>

              {activeFilterEntries.length > 0 && (
                <div className="nk-active-chips">
                  {activeFilterEntries.map(([key, val]) => (
                    <span key={key} className="nk-chip">
                      <span>{val}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${key}`}
                        onClick={() => removeSingleFilter(key)}
                      >
                        <Icon name="x" size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {loading ? (
                <div className="nk-car-grid-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <VehicleCardSkeleton key={idx} />
                  ))}
                </div>
              ) : paginatedVehicles.length > 0 ? (
                <div className="nk-car-grid-3">
                  {paginatedVehicles.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      locale={locale}
                      badgeText={vehicle.year ? String(vehicle.year) : undefined}
                      detailLabel={t('Detail')}
                    />
                  ))}
                </div>
              ) : (
                <div className="nk-card" style={{ textAlign: 'center', padding: 52 }}>
                  <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 10 }}>
                    {t('no_cars_match') || 'No cars match your criteria.'}
                  </h3>
                  <button type="button" className="nk-btn nk-btn-gold" onClick={resetFilters}>
                    {t('reset_filter') || 'Reset Filter'}
                  </button>
                </div>
              )}

              {totalPages > 1 && (
                <nav className="nk-pagination" aria-label="Pagination">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`nk-page-btn ${currentPage === page ? 'is-active' : ''}`}
                      onClick={() => {
                        setCurrentPage(page);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      {page}
                    </button>
                  ))}
                </nav>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
