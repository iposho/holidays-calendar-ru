import { ReactNode } from 'react';
import { Metadata } from 'next';

import { Onest, JetBrains_Mono } from 'next/font/google';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/react';
import { Metrika } from '@/components/metrika';

import '@/styles/tailwind.css';

interface LayoutProps {
  children: ReactNode;
}

export const metadata: Metadata = {
  title: 'Производственный календарь РФ API',
  description: 'Производственные календари РФ (2023—2027) в формате JSON. REST API и MCP-сервер для получения данных.',
  metadataBase: new URL('https://calendar.kuzyak.in'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    siteName: 'Производственный календарь РФ API',
    url: new URL('https://calendar.kuzyak.in'),
    type: 'website',
    images: [new URL('/opengraph-image.png', 'https://calendar.kuzyak.in')],
    title: 'Производственный календарь РФ API',
    description: 'Производственные календари РФ (2023—2027) в формате JSON. REST API и MCP-сервер для получения данных.',
  },
  verification: {
    yandex: 'a52f1210dfd6f94c',
  },
};

const onest = Onest({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-mono',
});

// Выставляет сохранённую тему до первой отрисовки, чтобы страница не мигала
const THEME_INIT = 'try{var t=localStorage.getItem("theme");'
  + 'if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t}}catch(e){}';

const isProduction = process.env.NODE_ENV === 'production';

function Layout({ children }: LayoutProps) {
  return (
    <html lang="ru" className={`${onest.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive">{THEME_INIT}</Script>
      </head>
      <body className="font-sans antialiased">{children}</body>
      {
        isProduction
        && (
          <>
            <Analytics />
            <Metrika />
          </>
        )
      }
    </html>
  );
}

export default Layout;
