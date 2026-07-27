import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from './context/ThemeContext';
import { JetBrains_Mono, Montserrat, Roboto } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale } from 'next-intl/server';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});

const roboto = Roboto({
  weight: ['100', '300', '400', '500', '700', '900'],
  subsets: ['latin'],
  variable: '--font-roboto',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Gabriel Arruda.',
  icons: {
    icon: '/favicon.ico',
  },
};

import { LoadingProvider } from './context/LoadingContext';
import Preloader from './components/Preloader';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${jetbrainsMono.variable} ${montserrat.variable} ${roboto.variable}`}>
      <head>
        {/* Runs before first paint: applies the saved theme and marks whether the
            preloader already played this session, so neither one flashes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
var t=localStorage.getItem('theme')||'dark';
document.documentElement.setAttribute('data-theme',t);
if(sessionStorage.getItem('preloader-seen')==='1'){document.documentElement.setAttribute('data-preloader','skip');}
}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`,
          }}
        />
      </head>
      <body style={{ margin: 0, padding: 0 }}>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <LoadingProvider>
              <Preloader />
              {children}
            </LoadingProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
