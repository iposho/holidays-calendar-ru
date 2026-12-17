'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

const systemTheme = (): Theme => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    // Пока пользователь не выбрал тему, кнопка следует за настройкой системы
    const sync = () => {
      const saved = document.documentElement.dataset.theme;
      setTheme(saved === 'light' || saved === 'dark' ? saved : systemTheme());
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Хранилище недоступно: тема сохранится только до перезагрузки
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!theme}
      aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
      className={
        'ml-1 grid size-9 cursor-pointer place-items-center rounded-md border border-border '
        + 'transition-colors hover:border-foreground/40'
      }
    >
      {theme === 'dark'
        ? <Sun className="size-4" aria-hidden="true" />
        : <Moon className="size-4" aria-hidden="true" />}
    </button>
  );
}
