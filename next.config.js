/** @type {import('next').NextConfig} */

// https://nextjs.org/docs/app/api-reference/next-config-js/

const { years } = require('./scripts/calendar/calendarApi');
const packageJson = require('./package.json');

const buildDate = new Date().toISOString();
const isDevelopment = process.env.NODE_ENV === 'development';

// Security headers задаются здесь, а не в proxy/middleware: proxy вызывался бы
// (и оплачивался) на каждый запрос, а эти заголовки CDN добавляет бесплатно
const SECURITY_HEADERS = Object.entries({
  'X-DNS-Prefetch-Control': 'on',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer-when-downgrade',
  'Content-Security-Policy': [
    'default-src \'self\'',
    `script-src 'self' 'unsafe-inline' ${isDevelopment ? '\'unsafe-eval\'' : ''} https://mc.yandex.ru`,
    'style-src \'self\' \'unsafe-inline\'',
    'img-src \'self\' data: https://vercelbadge.vercel.app https://mc.yandex.ru',
    'connect-src \'self\' https://mc.yandex.ru',
    'frame-ancestors \'none\'',
    'base-uri \'self\'',
    'form-action \'self\'',
  ].join('; '),
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
}).map(([key, value]) => ({ key, value }));

// Данные меняются редко: клиент держит ответ сутки и не повторяет запрос,
// CDN — год (кэш сбрасывается при деплое)
const API_CACHE = { key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=31536000' };
// Подписка на все годы обновляется чаще
const SUBSCRIPTION_CACHE = { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400, must-revalidate' };
const ICS_TYPE = { key: 'Content-Type', value: 'text/calendar; charset=utf-8' };
const ETAG = { key: 'ETag', value: `"calendar-${packageJson.version}-${buildDate.split('T')[0]}"` };

// Только существующие даты попадают в статические файлы, все остальное
// обрабатывает src/app/api/calendar/[...path]/route.ts (ответ 422)
const YEAR = `:year(${years.join('|')})`;
// Месяц и день хранятся только с ведущим нулем: /2023/1/5, /2023/01/5 и /2023/1/05 -> 2023/01/05.json
const MONTHS = [
  { source: ':month(0[1-9]|1[0-2])', destination: ':month' },
  { source: ':month([1-9])', destination: '0:month' },
];
const DAYS = [
  { source: ':day(0[1-9]|[12]\\d|3[01])', destination: ':day' },
  { source: ':day([1-9])', destination: '0:day' },
];
const commonYears = years.filter((y) => new Date(y, 2, 0).getDate() === 28);
const IMPOSSIBLE_DATES = [
  `/api/calendar/${YEAR}/:month(0?2)/:day(30|31)`,
  `/api/calendar/${YEAR}/:month(0?[469]|11)/:day(31)`,
  `/api/calendar/:year(${commonYears.join('|')})/:month(0?2)/:day(29)`,
];

const nextConfig = {
  compress: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  env: {
    YANDEX_METRIKA_ID: process.env.YANDEX_METRIKA_ID,
    BUILD_DATE: buildDate,
  },
  async rewrites() {
    // Serve static JSON files from public/static-api instead of hitting route handlers
    return [
      // Root calendar endpoint
      { source: '/api/calendar', destination: '/static-api/calendar/index.json' },
      // All-years subscription calendar (.ics)
      { source: '/api/calendar/ics', destination: '/static-api/calendar/ics/index.ics' },
      { source: '/api/calendar/subscribe.ics', destination: '/static-api/calendar/ics/index.ics' },
      { source: '/api/calendar/calendar.ics', destination: '/static-api/calendar/ics/index.ics' },
      { source: '/static-api/calendar/ics', destination: '/static-api/calendar/ics/index.ics' },
      // Single-year calendar (.ics)
      { source: `/api/calendar/${YEAR}/ics`, destination: '/static-api/calendar/ics/:year.ics' },
      { source: '/static-api/calendar/:year(\\d{4})\\.ics', destination: '/static-api/calendar/ics/:year.ics' },
      // 30 февраля, 31 апреля и т. п.
      ...IMPOSSIBLE_DATES.map((source) => ({ source, destination: '/api/calendar/invalid-day' })),
      ...MONTHS.flatMap((month) => DAYS.map((day) => ({
        source: `/api/calendar/${YEAR}/${month.source}/${day.source}`,
        destination: `/static-api/calendar/:year/${month.destination}/${day.destination}.json`,
      }))),
      ...MONTHS.map((month) => ({
        source: `/api/calendar/${YEAR}/${month.source}`,
        destination: `/static-api/calendar/:year/${month.destination}.json`,
      })),
      { source: `/api/calendar/${YEAR}/holidays`, destination: '/static-api/calendar/:year/holidays.json' },
      { source: `/api/calendar/${YEAR}`, destination: '/static-api/calendar/:year.json' },
    ];
  },
  async headers() {
    // Порядок важен: следующее правило переопределяет одноименные заголовки предыдущего
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      { source: '/api/calendar/:path*', headers: [API_CACHE, ETAG] },
      { source: '/static-api/calendar/:path*', headers: [API_CACHE, ETAG] },
      { source: '/api/calendar/:year(\\d{4})/ics', headers: [ICS_TYPE] },
      { source: '/static-api/calendar/:year(\\d{4})\\.ics', headers: [ICS_TYPE] },
      { source: '/api/calendar/:file(ics|subscribe\\.ics|calendar\\.ics)', headers: [ICS_TYPE, SUBSCRIPTION_CACHE] },
      { source: '/static-api/calendar/ics/index.ics', headers: [ICS_TYPE, SUBSCRIPTION_CACHE] },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'vercelbadge.vercel.app',
      },
    ],
  },
};

module.exports = nextConfig;
