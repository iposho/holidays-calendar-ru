'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ApiState {
  path: string;
  status: number;
  body: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

// Настоящий запрос к API за сегодняшний день: дата известна только в браузере,
// потому что страница собирается статически
export function HeroResponse() {
  const [state, setState] = useState<ApiState | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const now = new Date();
    const path = `/api/calendar/${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())}`;
    const controller = new AbortController();

    fetch(path, { signal: controller.signal })
      .then(async (res) => {
        const json = await res.json();
        setState({ path, status: res.status, body: JSON.stringify(json, null, 2) });
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
      });

    return () => controller.abort();
  }, []);

  const ok = state?.status === 200;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-code-bg text-code-fg',
        'shadow-[0_24px_60px_-30px_oklch(0.2_0.035_260/0.45)]',
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
        <p className="min-w-0 break-words font-mono text-xs sm:text-sm">
          <span className="text-code-fg/60">GET </span>
          {state?.path ?? '/api/calendar/…'}
        </p>
        {state && (
          <span
            className={cn(
              'shrink-0 rounded-md px-2 py-0.5 font-mono text-xs font-semibold',
              ok ? 'bg-emerald-400/15 text-emerald-300' : 'bg-red-400/15 text-red-300',
            )}
          >
            {state.status}
          </span>
        )}
      </div>

      <pre
        aria-live="polite"
        className={cn(
          'h-[17rem] overflow-auto px-5 py-4 font-mono text-sm leading-relaxed transition-opacity duration-300',
          state || failed ? 'opacity-100' : 'opacity-0',
        )}
      >
        {failed ? 'Не удалось получить ответ API. Обновите страницу.' : state?.body}
      </pre>
    </div>
  );
}
