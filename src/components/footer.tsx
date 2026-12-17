const linkClass = 'transition-colors hover:text-foreground';

export function Footer({ version }: { version?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-5 py-10 text-sm text-muted-foreground md:flex-row md:px-8">
      <p>
        {`© 2023–${year} `}
        <a href="https://kuzyak.in" target="_blank" rel="noopener noreferrer" className={linkClass}>
          Павел Кузякин
        </a>
      </p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        <li>
          <a
            href="https://github.com/iposho/holidays-calendar-ru/blob/main/LICENSE"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Лицензия MIT
          </a>
        </li>
        <li>
          <a
            href="https://github.com/iposho/holidays-calendar-ru"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            GitHub
          </a>
        </li>
        <li>
          <a href="/swagger" target="_blank" rel="noopener noreferrer" className={linkClass}>
            Swagger UI
          </a>
        </li>
        {version && <li className="font-mono">{`v${version}`}</li>}
      </ul>
    </footer>
  );
}
