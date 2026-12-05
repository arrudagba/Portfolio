import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from './context/ThemeContext';
import { JetBrains_Mono, Roboto } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale, getTranslations } from 'next-intl/server';
import { LoadingProvider } from './context/LoadingContext';
import MotionProvider from './components/MotionProvider';
import Preloader from './components/Preloader';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

// Only blog posts are set in Roboto (see .post-content in globals.css), so it is
// not preloaded on every route, and only the weights the post styles use ship.
const roboto = Roboto({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-roboto',
  display: 'swap',
  preload: false,
});

const DESCRIPTION =
  'Gabriel Arruda — Software Engineer and Cybersecurity enthusiast specializing in Full-stack Development and Application Security.';

export const metadata: Metadata = {
  title: {
    default: 'Gabriel Arruda.',
    template: '%s | Gabriel Arruda.',
  },
  description: DESCRIPTION,
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    title: 'Gabriel Arruda.',
    description: DESCRIPTION,
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  const t = await getTranslations('Common');

  return (
    // The pre-paint script below sets data-theme / data-preloader on <html> before
    // React hydrates, so those attributes legitimately differ from the server HTML.
    <html
      lang={locale}
      className={`${jetbrainsMono.variable} ${roboto.variable}`}
      suppressHydrationWarning
    >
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
        {/* First stop for keyboard and screen-reader users: jumps past the
            navigation to the page's <main id="main">. Off-screen until focused. */}
        <a href="#main" className="skip-link">
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <LoadingProvider>
              <MotionProvider>
                <Preloader />
                {children}
              </MotionProvider>
            </LoadingProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
