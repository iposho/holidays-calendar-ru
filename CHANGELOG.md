# Changelog

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.17.0] - 2026-12-22

### Added
- **Site**: в разделе «Эндпоинты» ссылки на документацию на GitHub и DeepWiki
- **API**: MCP-сервер `/api/mcp` для AI-агентов с инструментами `check_day`, `count_working_days`, `add_working_days`, `next_days_off`; не больше 60 запросов в минуту с IP (правило Vercel Firewall), пачки JSON-RPC отклоняются
- **Site**: раздел о MCP-сервере на главной и пункт «MCP» в шапке
- **Site**: переключатель светлой и тёмной темы в шапке; выбор сохраняется в `localStorage`, без выбора тема следует настройке системы
- **Site**: в первом экране показывается настоящий ответ API за сегодняшний день

### Security
- **Deps**: закрыты алерты Dependabot по `glob` (≤ 14.0.5) и `minimatch` (< 11.0.8): через `overrides` в `package.json` используются `glob` 14.0.9 и `minimatch` 11.0.15. Уязвимости были только в dev-зависимостях (eslint, jest), на сайт и API они не влияли. `test-exclude` поднят до 7 ради совместимости с `glob` 14

### Changed
- **Site**: новый дизайн главной страницы: шрифт Onest, новая палитра, закреплённая шапка, списки вместо карточек с градиентами, раздел подписки перенесён в конец, добавлен `lang="ru"`
- **Docs**: превью `public/opengraph-image.png` заменено снимком нового дизайна
- **API**: удален `proxy.ts` — он запускал функцию на каждый запрос. Security headers задаются в `next.config.js`, ошибки 422 отдает обработчик, который вызывается только для ошибочных путей
- **API**: браузеры и HTTP-клиенты кэшируют ответы сутки (`max-age=86400` вместо `max-age=0`)
- **Docs**: в README, Swagger и `llms.txt` описано, как кэшировать ответы, и о том, что для клиентов с аномальной нагрузкой включено ограничение частоты (после превышения блокировка IP на 15 минут, ответ `403`). В README описаны стратегия кеширования и правило Vercel Firewall (условие, лимит, управление через CLI)
- **Site**: подсветка кода и стили блока с примерами выводятся средствами React без `dangerouslySetInnerHTML`, предупреждения ESLint `react/no-danger` исчезли

### Fixed
- **Site**: текст и иконки на кнопках с цветным фоном (например «Apple Calendar / Outlook») были почти черными на синем: `text-foreground` задавался всем элементам, а не `body`, и дочерние элементы не наследовали цвет кнопки

## [1.16.1] - 2026-09-28

### Changed
- **API**: расчеты реализованы один раз в `scripts/calendar/calendarApi.js` — его используют генератор статического API, `src/helpers/*` и валидация в `proxy.ts` (раньше генератор содержал копию расчетов, не покрытую тестами). Ответы API не изменились
- **API**: месяц и день хранятся в статическом API только с ведущим нулем, пути `/2023/1/5`, `/2023/01/5`, `/2023/1/05` приводятся к нему в rewrites — 1903 файла вместо 4259. Прямые запросы к `/static-api/calendar/{year}/{m}/{d}.json` без ведущего нуля больше не работают, публичные `/api/calendar/...` — без изменений
- **API**: поиск по дате через `Map` вместо линейного перебора, генерация API быстрее примерно вдвое
- **Data**: `update-calendar` прерывает запросы к consultant.ru и publication.pravo.gov.ru через 30 секунд
- **Tests**: сверка сгенерированных файлов API с расчетами, тесты сериализации ICS
- **Docs**: руководство по обновлению календаря в README — команды, шаги скрипта, таблица ошибок и предупреждений, запуск из GitHub Actions, чек-лист после добавления нового года

### Fixed
- **ICS**: файлы соответствуют RFC 5545 — строки разделяются CRLF, строки длиннее 75 байт переносятся без разрыва символов UTF-8, в текстовых значениях экранируются `\`, `;`, `,` и переводы строк. UID событий не изменились, подписчики не получат дублей
- **Data**: парсер consultant.ru не обрывал список переносов на сокращении «г.» («с субботы 28 декабря 2024 г. на …»)

### Removed
- Неиспользуемые модули: `generateData`, `generateHolidays`, `generateMonth`, `createDateString`, `generateStaticParams`, `config/cache`, `readmeFetcher`, `theme-provider`, `page.module.scss`, `tailwind.config.js`
- **Deps**: `next-themes`, `react-markdown`, `rehype-highlight`, `remark-gfm`, `sass`, `tailwindcss-animate`

## [1.16.0] - 2026-09-24

### Added
- Производственный календарь на 2027 год (постановление Правительства РФ от 17.09.2026 № 1187)
- `src/data/decrees.json` — постановления Правительства РФ о переносе выходных за 2023–2027 годы со ссылками
- Поле `decree` в ответах `/api/calendar/{year}` и `/api/calendar/{year}/holidays`
- Поля `from` у перенесенных выходных и `workingWeekends` в ответе `/api/calendar/{year}/holidays` (#84)
- **ICS**: подписка на календарь `/api/calendar/ics` со всеми доступными годами, автообновлением `P1W` и поддержкой `webcal://`
- **Site**: интерактивный блок подписки на календарь (Apple Calendar / Outlook, Google Календарь, скопировать ссылку)
- Скрипт `npm run update-calendar` — загрузка и разбор календаря с consultant.ru, сборка данных; автоматически создает запись в `decrees.json` для нового года по странице consultant.ru
- Тесты: сверка каждого дня со снимком consultant.ru, годовые нормы рабочего времени, парсер; поддержка добавления будущих годов без поломки тестов
- **CI**: workflow «Update Calendar» — ручное обновление календаря из GitHub Actions с автоматическим PR в `develop`
- **Docs**: эндпоинты `/api/calendar/ics` и `/api/calendar/{year}/ics` описаны в README, Swagger и на главной странице
- **Docs**: `/llms.txt` — описание API для LLM и AI-агентов

### Changed
- **ICS**: файлы `.ics` перенесены в поддиректорию `/static-api/calendar/ics/`
- **Data**: ссылка на постановление 2027 года ведет на официальный портал publication.pravo.gov.ru
- `holidays` теперь содержит только праздничные дни по ст. 112 ТК РФ (в том числе выпавшие на выходные),
  а перенесенные выходные — в `transferredHolidays` (без дублирования)
- Единые названия праздников для всех годов
- Диапазон доступных годов определяется по данным
- `update-calendar` не перезаписывает снимок consultant.ru, если данные не изменились
- Описание сайта: календари за 2023–2027 годы
- **Deps**: next 16.3.4, axios 1.18.1, dompurify 3.4.16, swagger-ui-react 5.32.11, @babel/core 7.29.7 и другие обновления безопасности

### Fixed
- **Data**: `update-calendar` падает с ошибкой, если consultant.ru перенаправил на календарь другого года (страница 2024 года теперь открывает 2025)
- **Tests**: тесты календаря и годовых норм принимают вновь добавленные годы без ошибок жестко заданного диапазона
- 2024: 27 апреля — рабочая суббота, 29 апреля — выходной (перенос по постановлению № 1314)
- 2026: 9 января и 31 декабря больше не дублируются в списке праздников (#84)
- **ICS**: перенесенные выходные не дублируются в календаре `.ics`
- **Site**: примеры кода на главной странице использовали несуществующие поля ответа API

## [1.15.0] - 2025-01-15

### Added
- Статические endpoints для максимальной производительности API
- Автоматическая генерация статических JSON файлов при сборке проекта
- Скрипт `scripts/generate-static-api.js` для создания статических файлов
- Оптимизированная стратегия кеширования с ETag валидацией
- Раздельное кеширование для браузеров (24ч) и CDN (1 год)
- Поддержка условных запросов для проверки обновлений

### Changed
- API endpoints теперь обслуживаются статическими файлами вместо серверных вычислений
- Настроены rewrites в next.config.js для перенаправления на статические файлы
- Обновлена документация с описанием статических endpoints и стратегии кеширования
- Улучшена производительность загрузки API данных

### Fixed
- Удалены сгенерированные файлы из Git репозитория для оптимизации размера
- Добавлена папка `/public/static-api/` в .gitignore
- Ускорены Git операции (клонирование, мерж, diff)

## [1.14.0] - 2025-01-04

### Added
- Календарь на 2026 год с полным набором праздников и выходных дней
- Данные праздников 2026 года согласно официальному производственному календарю РФ
- Сокращенные рабочие дни для 2026 года (30 апреля, 8 мая, 11 июня, 3 ноября)
- Перенос выходного дня 31 декабря 2026 года (перенос с 4 января)
- Тесты для проверки корректности данных календаря 2026 года

### Changed
- Обновлен LAST_AVAILABLE_YEAR до 2026 в holidaysLoader.ts
- Расширен диапазон доступных годов в API

## [1.13.1] - 2025-07-04

### Added
- Russian comments in generated TypeScript file
- Documentation update about static API generation

## [1.13.0] - 2025-07-04

### Added
- Static generation of calendar API routes for better performance
- Yandex verification meta tag
- Improved SEO metadata for Google snippet

### Changed
- Optimized caching settings for static data
- Optimized API static generation to reduce build requests
- Updated dependencies (@babel/runtime, dompurify, swagger-ui-react, @babel/runtime-corejs3, axios, next, brace-expansion)

### Fixed
- ESLint issues in `holidaysLoader.ts`

