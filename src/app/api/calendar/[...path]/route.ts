import { NextResponse } from 'next/server';
import { isNotCorrectYear, isNotCorrectMonth, isNotCorrectDay } from '@/helpers/isNotCorrect';
import { getErrorMessages } from '@/helpers/getErrorMessages';

// Корректные запросы сюда не попадают: rewrites в next.config.js отдают их
// статическими файлами из CDN. Функция запускается только для ошибочных путей.

const getErrorType = ([yearPart, monthPart, dayPart]: string[]) => {
  // Сюда rewrites направляют несуществующие даты (30 февраля, 31 апреля и т. п.)
  if (yearPart === 'invalid-day') return 'day';

  const year = parseInt(yearPart, 10);
  if (Number.isNaN(year) || isNotCorrectYear(year)) return 'year';
  if (monthPart === undefined) return null;

  const month = parseInt(monthPart, 10);
  if (Number.isNaN(month) || isNotCorrectMonth(month)) return 'month';
  if (dayPart === undefined) return null;

  const day = parseInt(dayPart, 10);
  return Number.isNaN(day) || isNotCorrectDay(year, month, day) ? 'day' : null;
};

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const type = getErrorType((await params).path);
  const body = type ? getErrorMessages(type) : { error: 'Not found', status: 404 };

  // CDN кэширует ошибку, чтобы повторные запросы не запускали функцию
  return NextResponse.json(body, {
    status: body.status,
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000' },
  });
}
