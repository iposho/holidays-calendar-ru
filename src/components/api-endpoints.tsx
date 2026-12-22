import { ArrowUpRight } from 'lucide-react';

const endpoints = [
  {
    path: '/api/calendar',
    description: 'Список доступных календарей',
  },
  {
    path: '/api/calendar/{year}',
    description: 'Календарь на год',
  },
  {
    path: '/api/calendar/{year}/holidays',
    description: 'Праздничные, сокращённые и перенесённые дни',
  },
  {
    path: '/api/calendar/{year}/{month}',
    description: 'Календарь на месяц',
  },
  {
    path: '/api/calendar/{year}/{month}/{day}',
    description: 'Информация о конкретном дне',
  },
  {
    path: '/api/calendar/ics',
    description: 'Подписка на календарь: все годы, автообновление',
  },
  {
    path: '/api/calendar/{year}/ics',
    description: 'Календарь на выбранный год в формате iCalendar',
  },
];

const docLinks = [
  { href: '/swagger', label: 'Документация Swagger' },
  { href: 'https://github.com/iposho/holidays-calendar-ru#readme', label: 'Документация на GitHub' },
  { href: 'https://deepwiki.com/iposho/holidays-calendar-ru', label: 'DeepWiki' },
];

const usageNotes = [
  {
    title: 'Кэшируйте ответы',
    text: 'Данные меняются редко: для даты хватит одного запроса в сутки. '
      + 'Браузеры кэшируют ответ сами, серверным клиентам (axios, fetch в Node.js) нужен свой кэш.',
  },
  {
    title: 'Берите год целиком',
    text: 'Чтобы проверить много дат, один раз запросите /api/calendar/{year}/holidays '
      + 'и считайте дни у себя.',
  },
  {
    title: 'Есть ограничение частоты',
    text: 'Клиенты с аномальной нагрузкой блокируются по IP на 15 минут и получают ответ 403 Forbidden. '
      + 'Если он пришёл, включите кэширование.',
  },
];

// Параметры пути выделяются цветом, чтобы шаблон читался с первого взгляда
function PathView({ path }: { path: string }) {
  return (
    <code className="break-all font-mono text-sm">
      {path.split(/(\{[a-z]+\})/).map((part, index) => (
        // Части пути статичны и не переупорядочиваются, поэтому индекс безопасен как ключ
        // eslint-disable-next-line react/no-array-index-key
        <span key={`${index}-${part}`} className={part.startsWith('{') ? 'text-accent' : undefined}>{part}</span>
      ))}
    </code>
  );
}

export function ApiEndpoints() {
  return (
    <section id="endpoints" className="mx-auto max-w-6xl scroll-mt-14 px-5 py-16 md:px-8 md:py-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">Эндпоинты</h2>
          <p className="mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Все методы работают через GET и возвращают JSON, кроме подписок в формате iCalendar.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {docLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent underline-offset-4 hover:underline"
                >
                  {link.label}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold">Кэширование и лимиты</h3>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
              {usageNotes.map((note) => (
                <li key={note.title}>
                  <span className="font-medium text-foreground">
                    {note.title}
                    {'. '}
                  </span>
                  {note.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="divide-y divide-border self-start border-y border-border">
          {endpoints.map((endpoint) => (
            <li
              key={endpoint.path}
              className="grid grid-cols-[minmax(0,1fr)] gap-1 py-4 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-4"
            >
              <span className="font-mono text-xs font-semibold leading-6 text-holiday">GET</span>
              <div>
                <PathView path={endpoint.path} />
                <p className="mt-1 text-sm text-muted-foreground">{endpoint.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
