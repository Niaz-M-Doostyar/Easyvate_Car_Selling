'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icons';
import { fetchCached, getCachedSync } from '@/lib/clientCache';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'ps', label: 'پښتو' },
  { code: 'fa', label: 'دری' },
];

export default function Header({ activeSection = 'top', isSpa = false, onNavigateSection }) {
  const pathname = usePathname();
  const params = useParams();
  const locale = params?.locale || 'en';
  const adminLocale = locale === 'fa' ? 'prs' : locale;
  const { t } = useTranslation('common');

  const cachedHeader = getCachedSync('/api/header');
  const [contact, setContact] = useState(cachedHeader?.contact || null);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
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
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setShowLangDropdown(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowLangDropdown(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const weekdayHours = contact?.weekdays || '08:00 am to 05:00 pm';
  const email = contact?.email || 'info@niazikhpalwak.com';
  const phone = contact?.phone || '(+93) 700 000 000';

  const currentPath = (() => {
    if (!pathname) return '/';
    const segments = pathname.split('/');
    const rest = segments.slice(2).join('/');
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
    const newPathname = pathname
      ? pathname.replace(/^\/[^/]+/, `/${newLocale}`)
      : `/${newLocale}`;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    setShowLangDropdown(false);
    setMobileOpen(false);
    window.location.href = `${newPathname}${search}${hash}`;
  };

  const currentLangLabel = LANGUAGES.find((l) => l.code === locale)?.label || t('language');

  return (
    <>
      <header className={`nk-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="nk-container nk-header-inner">
          <Link
            href={`/${locale}`}
            className="nk-brand"
            dir="ltr"
            onClick={(e) => {
              if (isSpa && onNavigateSection) {
                e.preventDefault();
                onNavigateSection('top');
              }
            }}
          >
            <img src="/img/NiazaiKhapalwak.jpeg" alt="Niazi Khpalwak Motors" className="nk-brand-logo" />
            <span className="nk-brand-text">
              <span className="nk-brand-name">niazi khpalwak.</span>
              <span className="nk-brand-sub">Motors Showroom</span>
            </span>
          </Link>

          <nav className="nk-nav" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = isSpa ? activeSection === item.id : currentPath === item.path;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`nk-nav-link ${active ? 'is-active' : ''}`}
                  onClick={(e) => handleNavClick(e, item)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="nk-header-actions">
            <div className="nk-lang-wrap" ref={langRef}>
              <button
                type="button"
                className="nk-lang-btn"
                onClick={() => setShowLangDropdown((prev) => !prev)}
                aria-expanded={showLangDropdown}
                aria-haspopup="listbox"
              >
                <Icon name="globe" size={14} />
                <span>{currentLangLabel}</span>
                <Icon name="chevron-down" size={13} />
              </button>
              {showLangDropdown && (
                <div className="nk-lang-menu" role="listbox">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      role="option"
                      aria-selected={locale === lang.code}
                      className={`nk-lang-option ${locale === lang.code ? 'is-current' : ''}`}
                      onClick={() => changeLanguage(lang.code)}
                    >
                      <span>{lang.label}</span>
                      {locale === lang.code && <Icon name="check-circle" size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a href={`/admin/${adminLocale}/login`} className="nk-btn nk-btn-outline" style={{ padding: '9px 18px', fontSize: 13 }}>
              <span>{t('login')}</span>
              <Icon name="arrow-right" size={14} />
            </a>
          </div>

          <button
            type="button"
            className="nk-menu-toggle"
            onClick={() => setMobileOpen(true)}
            aria-label={t('menu') || 'Menu'}
            aria-expanded={mobileOpen}
          >
            <span>{t('menu') || 'Menu'}</span>
            <Icon name="menu" size={16} />
          </button>
        </div>
      </header>

      {/* Frosted Mobile Drawer */}
      <div
        className={`nk-drawer-backdrop ${mobileOpen ? 'is-open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <aside className={`nk-drawer ${mobileOpen ? 'is-open' : ''}`} aria-label="Mobile menu">
        <div className="nk-drawer-head">
          <Link href={`/${locale}`} className="nk-brand" dir="ltr" onClick={() => setMobileOpen(false)}>
            <img src="/img/NiazaiKhapalwak.jpeg" alt="Niazi Khpalwak Motors" className="nk-brand-logo" />
            <span className="nk-brand-text">
              <span className="nk-brand-name">niazi khpalwak.</span>
              <span className="nk-brand-sub">Motors</span>
            </span>
          </Link>
          <button
            type="button"
            className="nk-modal-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <nav className="nk-drawer-nav">
          {navItems.map((item) => {
            const active = isSpa ? activeSection === item.id : currentPath === item.path;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`nk-nav-link ${active ? 'is-active' : ''}`}
                onClick={(e) => handleNavClick(e, item)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>
            {t('language')}
          </div>
          <div className="nk-drawer-langs">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={locale === lang.code ? 'is-current' : ''}
                onClick={() => changeLanguage(lang.code)}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <a href={`/admin/${adminLocale}/login`} className="nk-btn nk-btn-primary" style={{ width: '100%' }}>
          <Icon name="user" size={15} />
          <span>{t('login')}</span>
        </a>

        <div className="nk-drawer-meta">
          <div className="nk-drawer-meta-row">
            <Icon name="clock" size={15} />
            <span>{weekdayHours}</span>
          </div>
          <a className="nk-drawer-meta-row" href={`tel:${phone}`} dir="ltr">
            <Icon name="phone" size={15} />
            <span>{phone}</span>
          </a>
          <a className="nk-drawer-meta-row" href={`mailto:${email}`}>
            <Icon name="mail" size={15} />
            <span>{email}</span>
          </a>
        </div>
      </aside>
    </>
  );
}
