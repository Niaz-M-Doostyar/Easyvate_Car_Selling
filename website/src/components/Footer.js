'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'next/navigation';
import { MapPin, Phone, Mail, Clock, ArrowUp } from 'lucide-react';
import { Icon } from '@/components/Icons';
import { fetchCached, getCachedSync } from '@/lib/clientCache';
import { getSpaText } from '@/lib/spaStrings';

const normalizeUrl = (url) => {
  if (!url || url === '#') return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
};

export default function Footer({ isSpa = false, onNavigateSection }) {
  const { t } = useTranslation('common');
  const params = useParams();
  const locale = params?.locale || 'en';
  const ui = getSpaText(locale);
  const cacheKey = `/api/footer?locale=${locale}`;
  const [contact, setContact] = useState(() => getCachedSync(cacheKey)?.contact || null);

  useEffect(() => {
    let active = true;
    fetchCached(cacheKey, 300_000)
      .then((data) => {
        if (active && data?.contact) setContact(data.contact);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [cacheKey]);

  const facebook = normalizeUrl(contact?.facebook);
  const twitter = normalizeUrl(contact?.x);
  const instagram = normalizeUrl(contact?.instagram);
  const youtube = normalizeUrl(contact?.youtube);
  const phone = contact?.phone || '+93 700 000 000';
  const email = (contact?.email || 'info@niazikhpalwak.com').replace('niazaikhpalwak.com', 'niazikhpalwak.com');
  const address = contact?.address || 'Kandahar, Afghanistan';
  const hours = contact?.weekdays || '8AM - 5PM';
  const description = (contact?.description || t('footerDesc')).replace(/Niazai/g, 'Niazi');

  const jump = (e, id) => {
    if (isSpa && onNavigateSection) {
      e.preventDefault();
      onNavigateSection(id);
    }
  };

  return (
    <footer className="vm-footer">
      <div className="vm-container">
        <div className="vm-footer-grid">
          <div>
            <Link href={`/${locale}`} onClick={(e) => jump(e, 'top')} className="vm-brand" style={{ marginBottom: 14 }}>
              <img src="/img/NiazaiKhapalwak.jpeg" alt={`${ui.brandName} ${ui.brandSub}`} className="vm-brand-logo" />
              <div className="vm-brand-text">
                <div className="vm-brand-name">{ui.brandName}</div>
                <div className="vm-brand-sub">{ui.brandSub}</div>
              </div>
            </Link>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--vm-muted)', maxWidth: '38ch' }}>{description}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              {[
                { href: facebook, icon: 'facebook', label: 'Facebook' },
                { href: twitter, icon: 'tiktok', label: 'TikTok' },
                { href: instagram, icon: 'instagram', label: 'Instagram' },
                { href: youtube, icon: 'youtube', label: 'YouTube' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="vm-icon-btn"
                  style={{ width: 38, paddingInline: 0 }}
                >
                  <Icon name={s.icon} size={15} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h5>{t('quick')}</h5>
            <ul className="vm-footer-links">
              <li><Link href={`/${locale}`} onClick={(e) => jump(e, 'top')}>{t('home')}</Link></li>
              <li><Link href={`/${locale}#inventory`} onClick={(e) => jump(e, 'inventory')}>{t('cars')}</Link></li>
              <li><Link href={`/${locale}#services`} onClick={(e) => jump(e, 'services')}>{t('service')}</Link></li>
              <li><Link href={`/${locale}#about`} onClick={(e) => jump(e, 'about')}>{t('about')}</Link></li>
              <li><Link href={`/${locale}#contact`} onClick={(e) => jump(e, 'contact')}>{t('contact')}</Link></li>
              <li><Link href={`/${locale}/privacy-policy`}>{t('privacy_title') || 'Privacy Policy'}</Link></li>
            </ul>
          </div>

          <div>
            <h5>{t('topBrand')}</h5>
            <ul className="vm-footer-links">
              <li><Link href={`/${locale}/car?brand=Toyota`}>{t('toyota')}</Link></li>
              <li><Link href={`/${locale}/car?brand=Landrover`}>Land Rover</Link></li>
              <li><Link href={`/${locale}/car?brand=Honda`}>Honda</Link></li>
              <li><Link href={`/${locale}/car?q=Lexus`}>Lexus</Link></li>
            </ul>
          </div>

          <div>
            <h5>{t('address')}</h5>
            <ul className="vm-footer-links">
              <li><MapPin size={15} style={{ color: 'var(--vm-primary)', flexShrink: 0 }} /><span>{address}</span></li>
              <li><Phone size={15} style={{ color: 'var(--vm-primary)', flexShrink: 0 }} /><a href={`tel:${phone}`} dir="ltr">{phone}</a></li>
              <li><Mail size={15} style={{ color: 'var(--vm-primary)', flexShrink: 0 }} /><a href={`mailto:${email}`}>{email}</a></li>
              <li><Clock size={15} style={{ color: 'var(--vm-primary)', flexShrink: 0 }} /><span>{hours}</span></li>
            </ul>
          </div>
        </div>

        <div className="vm-footer-bottom">
          <p>{(t('footer_rights') || '').replace(/Niazai/g, 'Niazi')}</p>
          <button
            type="button"
            className="vm-btn vm-btn-outline"
            style={{ padding: '7px 14px', fontSize: 12.5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={14} />
            <span>{ui.topBtn}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
