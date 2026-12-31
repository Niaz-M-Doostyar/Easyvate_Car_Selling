'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Heart,
  Globe,
  ChevronDown,
  Check,
  Menu,
  X,
  User,
  Phone,
  Mail,
  Clock,
} from 'lucide-react';
import { fetchCached, getCachedSync } from '@/lib/clientCache';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'ps', label: 'پښتو' },
  { code: 'fa', label: 'دری' },
];

export default function Header({
  activeSection = 'top',
  isSpa = false,
  onNavigateSection,
  onOpenSearch,
  savedCount = 0,
  showSavedOnly = false,
  onToggleSavedOnly,
}) {
  const pathname = usePathname();
  const params = useParams();
  const locale = params?.locale || 'en';
  const adminLocale = locale === 'fa' ? 'prs' : locale;
  const { t } = useTranslation('common');

  const cachedHeader = getCachedSync('/api/header');
  const [contact, setContact] = useState(cachedHeader?.contact || null);
  const [showLang, setShowLang] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchCached('/api/header', 300_000)
      .then((data) => {
        if (active && data?.contact) setContact(data.contact);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setShowLang(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowLang(false);
        setMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && onOpenSearch) {
        e.preventDefault();
        onOpenSearch();
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [onOpenSearch]);

  const weekdayHours = contact?.weekdays || '08:00 am to 05:00 pm';
  const email = contact?.email || 'info@niazikhpalwak.com';
  const phone = contact?.phone || '(+93) 700 000 000';

  const currentPath = (() => {
    if (!pathname) return '/';
    const rest = pathname.split('/').slice(2).join('/');
    return rest ? `/${rest}` : '/';
  })();

  const navItems = [
    { id: 'top', href: `/${locale}`, path: '/', label: t('home') },
    { id: 'inventory', href: `/${locale}#inventory`, path: '/car', label: t('cars') },
    { id: 'services', href: `/${locale}#services`, path: '/services', label: t('service') || 'Services' },
    { id: 'about', href: `/${locale}#about`, path: '/about', label: t('about') },
    { id: 'team', href: `/${locale}#team`, path: '/team', label: t('team') },
    { id: 'contact', href: `/${locale}#contact`, path: '/contact', label: t('contact') },
  ];

  const handleNavClick = (e, item) => {
    setMobileOpen(false);
    if (isSpa && onNavigateSection) {
      e.preventDefault();
      onNavigateSection(item.id);
    }
  };

  const changeLanguage = (newLocale) => {
    const newPathname = pathname ? pathname.replace(/^\/[^/]+/, `/${newLocale}`) : `/${newLocale}`;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    setShowLang(false);
    setMobileOpen(false);
    window.location.href = `${newPathname}${search}${hash}`;
  };

  const currentLangLabel = LANGUAGES.find((l) => l.code === locale)?.label || t('language');

  return (
    <>
      <header className={`vm-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="vm-container vm-header-inner">
          <Link
            href={`/${locale}`}
            className="vm-brand"
            dir="ltr"
            onClick={(e) => {
              if (isSpa && onNavigateSection) {
                e.preventDefault();
                onNavigateSection('top');
              }
            }}
          >
            <img src="/img/NiazaiKhapalwak.jpeg" alt="Niazi Khpalwak Motors" className="vm-brand-logo" />
            <div>
              <div className="vm-brand-name">Niazi Khpalwak</div>
              <div className="vm-brand-sub">Motors Market</div>
            </div>
          </Link>

          <nav className="vm-nav" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = isSpa ? activeSection === item.id : currentPath === item.path;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`vm-nav-item ${active ? 'is-active' : ''}`}
                  onClick={(e) => handleNavClick(e, item)}
                >
                  {active && (
                    <motion.span
                      layoutId="vmActiveNavPill"
                      className="vm-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="vm-header-actions">
            {onOpenSearch && (
              <button type="button" className="vm-icon-btn" onClick={onOpenSearch} aria-label="Quick search">
                <Search size={15} />
                <span className="vm-desktop-only" style={{ fontSize: 12.5 }}>{t('search') || 'Search'}</span>
                <span className="vm-kbd vm-desktop-only">⌘K</span>
              </button>
            )}

            {onToggleSavedOnly && (
              <button
                type="button"
                className="vm-icon-btn"
                onClick={onToggleSavedOnly}
                style={showSavedOnly ? { borderColor: 'var(--vm-rose)', color: 'var(--vm-rose)', background: '#fff1f2' } : undefined}
                aria-label="Saved vehicles"
              >
                <Heart size={15} fill={showSavedOnly || savedCount > 0 ? 'currentColor' : 'none'} />
                {savedCount > 0 && <span className="vm-badge-count">{savedCount}</span>}
              </button>
            )}

            <div className="vm-lang-wrap vm-desktop-only" ref={langRef}>
              <button
                type="button"
                className="vm-icon-btn"
                onClick={() => setShowLang((p) => !p)}
                aria-expanded={showLang}
              >
                <Globe size={15} />
                <span>{currentLangLabel}</span>
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {showLang && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="vm-lang-menu"
                  >
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        className={`vm-lang-option ${locale === lang.code ? 'is-current' : ''}`}
                        onClick={() => changeLanguage(lang.code)}
                      >
                        <span>{lang.label}</span>
                        {locale === lang.code && <Check size={14} />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a href={`/admin/${adminLocale}/login`} className="vm-btn vm-btn-dark vm-desktop-only" style={{ padding: '9px 16px' }}>
              <User size={14} />
              <span>{t('login')}</span>
            </a>

            <button
              type="button"
              className="vm-menu-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label={t('menu') || 'Menu'}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Spring Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.45)',
                backdropFilter: 'blur(6px)',
                zIndex: 130,
              }}
            />
            <motion.aside
              initial={{ x: locale === 'en' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: locale === 'en' ? '100%' : '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              style={{
                position: 'fixed',
                top: 0,
                bottom: 0,
                insetInlineEnd: 0,
                width: 'min(330px, 88vw)',
                background: '#ffffff',
                zIndex: 140,
                padding: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                boxShadow: '0 24px 60px rgba(15,23,42,0.22)',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 14, borderBottom: '1px solid var(--vm-line)' }}>
                <span className="vm-brand-name">Niazi Khpalwak</span>
                <button type="button" className="vm-close-btn" onClick={() => setMobileOpen(false)} aria-label="Close">
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {navItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item)}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 12,
                      fontWeight: 700,
                      fontSize: 15,
                      background: isSpa && activeSection === item.id ? 'var(--vm-primary-soft)' : 'transparent',
                      color: isSpa && activeSection === item.id ? 'var(--vm-primary)' : 'var(--vm-ink)',
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => changeLanguage(lang.code)}
                    style={{
                      padding: '8px 6px',
                      borderRadius: 10,
                      fontSize: 13,
                      fontWeight: 700,
                      border: '1px solid var(--vm-line)',
                      background: locale === lang.code ? 'var(--vm-primary)' : 'var(--vm-bg)',
                      color: locale === lang.code ? '#ffffff' : 'var(--vm-ink)',
                    }}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              <a href={`/admin/${adminLocale}/login`} className="vm-btn vm-btn-primary" style={{ width: '100%' }}>
                <User size={15} />
                <span>{t('login')}</span>
              </a>

              <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--vm-line)', display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13, color: 'var(--vm-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Clock size={14} /> {weekdayHours}</div>
                <a href={`tel:${phone}`} dir="ltr" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Phone size={14} /> {phone}</a>
                <a href={`mailto:${email}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Mail size={14} /> {email}</a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
