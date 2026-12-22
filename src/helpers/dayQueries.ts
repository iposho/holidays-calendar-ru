/*
  Запросы по датам для MCP-сервера (src/app/api/mcp/route.ts).
  Рабочий ли день, решает scripts/calendar/calendarApi.js — та же реализация, что и у API.
*/

import {
  years, getHolidays, getTransferredHolidays, getWorkingHolidays, getShortDays,
} from '../../scripts/calendar/calendarApi';
import { isWorkingDay } from './isWorkingDay';

const DAY_MS = 86_400_000;
const MIN_DATE = `${years[0]}-01-01`;
const MAX_DATE = `${years[years.length - 1]}-12-31`;

export const DATA_RANGE = `${MIN_DATE}…${MAX_DATE}`;

export interface DayInfo {
  date: string;
  isWorkingDay: boolean;
  isShortDay: boolean;
  /** Название праздника, переноса, рабочей субботы или предпраздничного дня */
  name?: string;
}

const toIso = (time: number): string => new Date(time).toISOString().slice(0, 10);

const parseDate = (iso: string): number => {
  const time = Date.parse(`${iso}T00:00:00Z`);
  // Проверка обратным преобразованием отсекает 2026-02-30 и другие несуществующие даты
  if (Number.isNaN(time) || toIso(time) !== iso) throw new RangeError(`Invalid date: ${iso}. Expected YYYY-MM-DD`);
  if (iso < MIN_DATE || iso > MAX_DATE) throw new RangeError(`Date ${iso} is out of available range ${DATA_RANGE}`);
  return time;
};

// Сегодняшняя дата по Москве
export const today = (now = new Date()): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow' }).format(now);

export const describeDay = (iso: string): DayInfo => {
  parseDate(iso);
  const [year, month, day] = iso.split('-').map(Number);
  const info = isWorkingDay(year, month, day);
  const name = [getHolidays, getTransferredHolidays, getWorkingHolidays, getShortDays]
    .map((list) => list(year).find((item: { date: string }) => item.date === iso)?.name)
    .find(Boolean);
  return {
    date: iso,
    isWorkingDay: info.isWorkingDay,
    isShortDay: info.isShortDay || false,
    ...(name && { name }),
  };
};

/** Обе даты входят в период */
export const countWorkingDaysBetween = (from: string, to: string) => {
  const start = parseDate(from);
  const end = parseDate(to);
  if (start > end) throw new RangeError('`from` must not be later than `to`');

  let workingDays = 0;
  let shortDays = 0;
  for (let time = start; time <= end; time += DAY_MS) {
    const day = describeDay(toIso(time));
    if (day.isWorkingDay) {
      workingDays++;
      if (day.isShortDay) shortDays++;
    }
  }
  const calendarDays = (end - start) / DAY_MS + 1;
  return {
    from,
    to,
    calendarDays,
    workingDays,
    notWorkingDays: calendarDays - workingDays,
    shortDays,
    workingHours40: workingDays * 8 - shortDays,
  };
};

/** Дата, отстоящая на `days` рабочих дней; сама `date` не считается. Отрицательное `days` — назад */
export const addWorkingDays = (date: string, days: number): DayInfo => {
  let time = parseDate(date);
  const step = days < 0 ? -DAY_MS : DAY_MS;
  let left = Math.abs(days);
  while (left > 0) {
    time += step;
    if (describeDay(toIso(time)).isWorkingDay) left--;
  }
  return describeDay(toIso(time));
};

/** Ближайшие блоки нерабочих дней длиной от `minLength`, начиная с `from` */
export const nextDaysOff = (from: string, minLength = 1, limit = 3) => {
  const end = parseDate(MAX_DATE);
  let time = parseDate(from);
  // Если `from` внутри выходных, блок возвращается целиком, с первого дня
  while (time > parseDate(MIN_DATE) && !describeDay(toIso(time)).isWorkingDay
    && !describeDay(toIso(time - DAY_MS)).isWorkingDay) time -= DAY_MS;

  const periods: { from: string; to: string; length: number; names: string[] }[] = [];
  let block: DayInfo[] = [];
  for (; time <= end && periods.length < limit; time += DAY_MS) {
    const day = describeDay(toIso(time));
    if (!day.isWorkingDay) block.push(day);
    if ((day.isWorkingDay || time === end) && block.length) {
      if (block.length >= minLength) {
        periods.push({
          from: block[0].date,
          to: block[block.length - 1].date,
          length: block.length,
          names: [...new Set(block.flatMap((d) => d.name ?? []))],
        });
      }
      block = [];
    }
  }
  return periods;
};
