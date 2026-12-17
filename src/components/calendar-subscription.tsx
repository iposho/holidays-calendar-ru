import { Calendar, ExternalLink, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/copy-button';

const CALENDAR_URL = 'https://calendar.kuzyak.in/api/calendar/ics';
const WEBCAL_URL = 'webcal://calendar.kuzyak.in/api/calendar/ics';
const GOOGLE_CALENDAR_URL = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(WEBCAL_URL)}`;

export function CalendarSubscription() {
  return (
    <section id="subscription" className="scroll-mt-14 border-y border-border bg-card">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">
            Подпишитесь в своём календаре
          </h2>
          <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
            Праздники, сокращённые смены и переносы выходных появятся в календаре сами.
            Новые постановления подтянутся автоматически.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <RefreshCw className="size-4 text-accent" aria-hidden="true" />
              Обновляется раз в неделю
            </li>
            <li className="flex items-center gap-2">
              <Calendar className="size-4 text-accent" aria-hidden="true" />
              Все годы сразу, 2023–2027 и далее
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <Button asChild size="lg" variant="default" className="w-full justify-start">
            <a href={WEBCAL_URL} title="Подписаться в Apple Calendar или Outlook">
              <Calendar aria-hidden="true" />
              Apple Calendar или Outlook
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full justify-start">
            <a
              href={GOOGLE_CALENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Добавить в Google Календарь"
            >
              <ExternalLink aria-hidden="true" />
              Google Календарь
            </a>
          </Button>

          <div className="pt-2">
            <p className="mb-2 text-sm text-muted-foreground">
              Для Яндекс Календаря и других клиентов с поддержкой ICS вставьте ссылку:
            </p>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background py-2 pl-4 pr-2">
              <code className="min-w-0 truncate font-mono text-sm">{CALENDAR_URL}</code>
              <CopyButton text={CALENDAR_URL} label="Скопировать ссылку" variant="secondary" withText />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
