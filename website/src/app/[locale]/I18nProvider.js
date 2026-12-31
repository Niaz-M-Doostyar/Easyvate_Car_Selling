'use client';

import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';

export default function I18nProvider({ children }) {
  const params = useParams();
  const locale = params?.locale || 'en';

  // Synchronously switch language before render since resources are pre-bundled
  if (i18n.language !== locale && ['en', 'fa', 'ps'].includes(locale)) {
    i18n.changeLanguage(locale);
  }

  useEffect(() => {
    if (i18n.language !== locale && ['en', 'fa', 'ps'].includes(locale)) {
      i18n.changeLanguage(locale);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === 'en' ? 'ltr' : 'rtl';
    }
  }, [locale]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
