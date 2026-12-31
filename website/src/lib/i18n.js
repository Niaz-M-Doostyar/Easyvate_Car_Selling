import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import enCommon from '@/locales/en/common.json';
import faCommon from '@/locales/fa/common.json';
import psCommon from '@/locales/ps/common.json';

const resources = {
  en: { common: enCommon },
  fa: { common: faCommon },
  ps: { common: psCommon },
};

if (!i18next.isInitialized) {
  i18next.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    defaultNS: 'common',
    ns: ['common'],
    supportedLngs: ['en', 'fa', 'ps'],
    interpolation: { escapeValue: false },
    initImmediate: false,
    react: { useSuspense: false },
  });
}

export default i18next;
