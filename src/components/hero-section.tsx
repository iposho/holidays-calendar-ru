import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/copy-button';
import { HeroResponse } from '@/components/hero-response';
import { AVAILABLE_YEARS } from '@/utils/holidaysLoader';

const CURL_EXAMPLE = 'curl https://calendar.kuzyak.in/api/calendar/2026/holidays';

export function HeroSection({ version }: { version?: string }) {
  const firstYear = AVAILABLE_YEARS[0];
  const lastYear = AVAILABLE_YEARS[AVAILABLE_YEARS.length - 1];

  return (
    <section
      id="top"
      className={
        'mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 pb-20 pt-14 md:px-8 '
        + 'lg:grid-cols-2 lg:gap-16 lg:pb-28 lg:pt-24'
      }
    >
      <div>
        <p
          className={
            'mb-6 inline-flex items-center gap-2 rounded-full border border-border '
            + 'bg-card px-3 py-1 text-sm text-muted-foreground'
          }
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-holiday" />
          {`Данные за ${firstYear}–${lastYear}${version ? `, версия ${version}` : ''}`}
        </p>

        <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          Производственный календарь России в одном запросе
        </h1>

        <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
          Бесплатное REST API: праздники, сокращённые дни и переносы выходных в JSON.
          Без ключей и регистрации. Для ИИ-агентов есть MCP-сервер.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="default">
            <a href="#endpoints">
              Смотреть эндпоинты
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#subscription">Подписаться в календаре</a>
          </Button>
        </div>

        <div className="mt-10 flex max-w-xl items-center justify-between gap-3 rounded-xl border border-border bg-card py-2 pl-4 pr-2">
          <code className="min-w-0 truncate font-mono text-sm">
            <span className="select-none text-muted-foreground">$ </span>
            {CURL_EXAMPLE}
          </code>
          <CopyButton text={CURL_EXAMPLE} label="Скопировать команду" />
        </div>
      </div>

      <HeroResponse />
    </section>
  );
}
