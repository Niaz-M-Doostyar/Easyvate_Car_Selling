import { headers } from 'next/headers';
import { Manrope } from 'next/font/google';
import './globals.css';
import './showroom.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-manrope',
});

export const metadata = {
  title: {
    default: 'Niazi Khpalwak Motors — Modern Automotive Showroom',
    template: '%s | Niazi Khpalwak Motors',
  },
  description:
    'Trusted automotive showroom in Kandahar, Afghanistan. Explore imported container vehicles, licensed cars, fair exchanges, and verified deals.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f7f8',
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const locale = headersList.get('x-locale') || 'en';
  const dir = locale === 'en' ? 'ltr' : 'rtl';

  return (
    <html lang={locale} dir={dir} className={manrope.variable}>
      <body className="nk-body">
        <div className="nk-ambient-bg" aria-hidden="true">
          <div className="nk-blob nk-blob-1" />
          <div className="nk-blob nk-blob-2" />
          <div className="nk-blob nk-blob-3" />
        </div>
        {children}
      </body>
    </html>
  );
}
