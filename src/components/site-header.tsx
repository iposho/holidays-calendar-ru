import { Github } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

const links = [
  { href: '#endpoints', label: 'Эндпоинты' },
  { href: '#examples', label: 'Примеры' },
  { href: '#mcp', label: 'MCP' },
  { href: '#subscription', label: 'Подписка' },
  { href: '/swagger', label: 'Swagger' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
        <a href="#top" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-holiday text-xs font-bold text-white"
          >
            РФ
          </span>
          <span className="hidden sm:inline">Производственный календарь</span>
        </a>

        <nav aria-label="Основная навигация" className="flex items-center gap-1 text-sm">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hidden rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground md:block"
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://github.com/iposho/holidays-calendar-ru"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-md border border-border px-3 py-1.5 transition-colors hover:border-foreground/40"
          >
            <Github className="size-4" aria-hidden="true" />
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
