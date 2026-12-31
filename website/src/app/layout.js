import { headers } from 'next/headers';
import { Plus_Jakarta_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import LenisProvider from '@/components/LenisProvider';
import './globals.css';
import './showroom.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});

const bahijTitr = localFont({
  src: [
    {
      path: './fonts/BahijTitr-Bold.woff2',
      weight: '100 900',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-bahij-titr',
  preload: false,
  declarations: [
    { prop: 'size-adjust', value: '124%' },
    { prop: 'ascent-override', value: '76%' },
    { prop: 'descent-override', value: '42%' },
    { prop: 'line-gap-override', value: '0%' },
  ],
});

export const metadata = {
  title: {
    default: 'Niazi Khpalwak Motors — Modern Car Selling & Ads Marketplace',
    template: '%s | Niazi Khpalwak Motors',
  },
  description:
    'Afghanistan’s modern car selling & vehicle ads marketplace. Browse verified container imports, licensed vehicles, compare cars side-by-side, and connect directly with our showroom.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const locale = headersList.get('x-locale') || 'en';
  const dir = locale === 'en' ? 'ltr' : 'rtl';

  return (
    <html lang={locale} dir={dir} className={`${jakarta.variable} ${bahijTitr.variable}`}>
      <body className="vm-body">
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
