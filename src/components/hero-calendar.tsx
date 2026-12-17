'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type DayKind = 'holiday' | 'short' | 'moved' | 'working';

export interface DayInfo {
  kind: DayKind;
  name: string;
}

interface HeroCalendarProps {
  years: number[];
  days: Record<string, DayInfo>;
}

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const KIND_STYLES: Record<DayKind, string> = {
  holiday: 'bg-holiday-soft text-holiday font-semibold',
  moved: 'bg-moved-soft text-moved font-semibold',
  short: 'bg-short-soft text-foreground font-semibold',
  working: 'bg-secondary text-foreground font-semibold',
};

const LEGEND: { kind: DayKind | 'weekend'; label: string; swatch: string }[] = [
  { kind: 'holiday', label: 'Праздник', swatch: 'bg-holiday' },
  { kind: 'moved', label: 'Перенесённый выходной', swatch: 'bg-moved' },
  { kind: 'short', label: 'Сокращённый день', swatch: 'bg-short' },
  { kind: 'working', label: 'Рабочая суббота', swatch: 'bg-foreground' },
];

const NAV_BUTTON = 'grid size-9 cursor-pointer place-items-center rounded-lg border border-border '
  + 'transition-colors hover:border-foreground/40 disabled:cursor-not-allowed disabled:opacity-40';

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

// Понедельник = 0
const weekdayOf = (y: number, m: number, d: number) => (new Date(y, m, d).getDay() + 6) % 7;

export function HeroCalendar({ years, days }: HeroCalendarProps) {
  const first = years[0];
  const last = years[years.length - 1];
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null);

  // Сегодняшняя дата известна только в браузере: страница собирается статически
  useEffect(() => {
    const now = new Date();
    const year = Math.min(Math.max(now.getFullYear(), first), last);
    const inRange = year === now.getFullYear();
    let month = 11;
    if (inRange) month = now.getMonth();
    else if (year === first) month = 0;
    setCursor({ year, month });
  }, [first, last]);

  const year = cursor?.year ?? last;
  const month = cursor?.month ?? 0;

  const cells = useMemo(() => {
    const offset = weekdayOf(year, month, 1);
    const count = new Date(year, month + 1, 0).getDate();
    // Всегда 6 недель, чтобы высота карточки не менялась при смене месяца
    return Array.from({ length: 42 }, (_, i) => (i >= offset && i < offset + count ? i - offset + 1 : null));
  }, [year, month]);

  const atStart = year === first && month === 0;
  const atEnd = year === last && month === 11;

  const shift = (delta: number) => {
    const index = year * 12 + month + delta;
    setCursor({ year: Math.floor(index / 12), month: index % 12 });
  };

  const today = cursor && typeof window !== 'undefined' ? new Date() : null;
  const todayKey = today ? toKey(today.getFullYear(), today.getMonth(), today.getDate()) : '';

  return (
    <div className={cn(
      'overflow-hidden rounded-2xl border border-border bg-card',
      'shadow-[0_1px_0_var(--border),0_24px_60px_-30px_oklch(0.2_0.035_260/0.35)]',
    )}
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            {MONTHS[month]}
            {' '}
            <span className="text-muted-foreground">{year}</span>
          </h2>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => shift(-1)}
            disabled={atStart || !cursor}
            aria-label="Предыдущий месяц"
            className={NAV_BUTTON}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            disabled={atEnd || !cursor}
            aria-label="Следующий месяц"
            className={NAV_BUTTON}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={cn('px-4 pb-4 pt-3 transition-opacity duration-300', cursor ? 'opacity-100' : 'opacity-0')}>
        <div className="grid grid-cols-7 gap-1 pb-1 text-center text-xs text-muted-foreground">
          {WEEKDAYS.map((name, i) => (
            <span key={name} className={cn('py-1', i >= 5 && 'text-holiday')}>{name}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (day === null) return <span key={`empty-${i + 1}`} aria-hidden="true" className="aspect-square" />;
            const key = toKey(year, month, day);
            const info = days[key];
            const weekend = weekdayOf(year, month, day) >= 5;
            const isToday = key === todayKey;
            return (
              <span
                key={key}
                title={info?.name}
                className={cn(
                  'relative grid aspect-square place-items-center rounded-lg text-sm tabular-nums',
                  info ? KIND_STYLES[info.kind] : cn(weekend ? 'text-holiday' : 'text-foreground'),
                  isToday && 'ring-1 ring-foreground/60',
                )}
              >
                {day}
              </span>
            );
          })}
        </div>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {LEGEND.map((item) => (
            <li key={item.kind} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={cn('size-2 rounded-full', item.swatch)} />
              {item.label}
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}
