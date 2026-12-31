'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'next/navigation';
import { Icon } from '@/components/Icons';
import { fetchCached, getCachedSync } from '@/lib/clientCache';

const normalizeUrl = (url) => {
  if (!url || url === '#') return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
};

export default function Footer({ isSpa = false, onNavigateSection }) {
  const { t } = useTranslation('common');
  const params = useParams();
  const locale = params?.locale || 'en';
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
  const email = contact?.email || 'info@niazikhpalwak.com';
  const address = contact?.address || 'Kandahar, Afghanistan';
  const hours = contact?.weekdays || '8AM - 5PM';
  const description = contact?.description || t('footerDesc');

  const jump = (e, sectionId) => {
    if (isSpa && onNavigateSection) {
      e.preventDefault();
      onNavigateSection(sectionId);
    }
  };

  return (
    <footer className="nk-footer">
      <div className="nk-container">
        <div className="nk-footer-grid">
          <div>
            <Link
              href={`/${locale}`}
              onClick={(e) => jump(e, 'top')}
              className="nk-brand"
              dir="ltr"
              style={{ marginBottom: 14 }}
            >
              <img src="/img/NiazaiKhapalwak.jpeg" alt="Niazi Khpalwak Motors" className="nk-brand-logo" />
              <span className="nk-brand-text">
                <span className="nk-brand-name">niazi khpalwak.</span>
                <span className="nk-brand-sub">Motors Showroom</span>
              </span>
            </Link>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--muted)', maxWidth: '38ch' }}>
              {description}
            </p>
            <div className="nk-footer-socials">
              <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <Icon name="facebook" size={15} />
              </a>
              <a href={twitter} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                <Icon name="tiktok" size={15} />
              </a>
              <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <Icon name="instagram" size={15} />
              </a>
              <a href={youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <Icon name="youtube" size={16} />
              </a>
            </div>
          </div>

          <div>
            <h5>{t('quick')}</h5>
            <ul className="nk-footer-links">
              <li>
                <Link href={`/${locale}`} onClick={(e) => jump(e, 'top')}>{t('home')}</Link>
              </li>
              <li>
                <Link href={`/${locale}#inventory`} onClick={(e) => jump(e, 'inventory')}>{t('cars')}</Link>
              </li>
              <li>
                <Link href={`/${locale}#services`} onClick={(e) => jump(e, 'services')}>{t('service')}</Link>
              </li>
              <li>
                <Link href={`/${locale}#about`} onClick={(e) => jump(e, 'about')}>{t('about')}</Link>
              </li>
              <li>
                <Link href={`/${locale}#contact`} onClick={(e) => jump(e, 'contact')}>{t('contact')}</Link>
              </li>
              <li>
                <Link href={`/${locale}/privacy-policy`}>{t('privacy_title') || 'Privacy Policy'}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h5>{t('topBrand')}</h5>
            <ul className="nk-footer-links">
              <li><Link href={`/${locale}/car?brand=Toyota`}>{t('toyota')}</Link></li>
              <li><Link href={`/${locale}/car?brand=Lexus`}>{t('luxus')}</Link></li>
              <li><Link href={`/${locale}/car?brand=Mercedes`}>{t('mercedes')}</Link></li>
              <li><Link href={`/${locale}/car?brand=BMW`}>{t('bmw')}</Link></li>
            </ul>
          </div>

          <div>
            <h5>{t('address')}</h5>
            <ul className="nk-footer-links">
              <li>
                <Icon name="map-pin" size={15} style={{ color: 'var(--accent)' }} />
                <span>{address}</span>
              </li>
              <li>
                <Icon name="phone" size={15} style={{ color: 'var(--accent)' }} />
                <a href={`tel:${phone}`} dir="ltr">{phone}</a>
              </li>
              <li>
                <Icon name="mail" size={15} style={{ color: 'var(--accent)' }} />
                <a href={`mailto:${email}`}>{email}</a>
              </li>
              <li>
                <Icon name="clock" size={15} style={{ color: 'var(--accent)' }} />
                <span>{hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="nk-footer-bottom">
          <p>{t('footer_rights')}</p>
          <button
            type="button"
            className="nk-btn nk-btn-outline"
            style={{ padding: '8px 16px', fontSize: 12.5 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <span>Back to top ↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
