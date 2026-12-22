import { CopyButton } from '@/components/copy-button';

const MCP_URL = 'https://calendar.kuzyak.in/api/mcp';
const CLAUDE_COMMAND = `claude mcp add --transport http holidays-ru ${MCP_URL}`;

const tools = [
  { name: 'check_day', description: 'Рабочий ли день, сокращённый ли и как называется праздник' },
  { name: 'count_working_days', description: 'Рабочие дни и часы за период' },
  { name: 'add_working_days', description: 'Дата через N рабочих дней: сроки по договорам и оплатам' },
  { name: 'next_days_off', description: 'Ближайшие выходные и длинные праздники' },
];

const connections = [
  { label: 'Адрес сервера (Streamable HTTP)', value: MCP_URL, copyLabel: 'Скопировать адрес' },
  { label: 'Claude Code', value: CLAUDE_COMMAND, copyLabel: 'Скопировать команду' },
];

export function McpSection() {
  return (
    <section id="mcp" className="mx-auto max-w-6xl scroll-mt-14 px-5 py-16 md:px-8 md:py-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">
            MCP для ИИ-агентов
          </h2>
          <p className="mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Агент не считает рабочие дни в уме, а спрашивает календарь. Без ключей,
            не больше 60 запросов в минуту с одного IP.
          </p>
        </div>

        <div className="min-w-0 space-y-8">
          <div className="space-y-4">
            {connections.map((item) => (
              <div key={item.label}>
                <p className="mb-2 text-sm text-muted-foreground">{item.label}</p>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card py-2 pl-4 pr-2">
                  <code className="min-w-0 truncate font-mono text-sm">{item.value}</code>
                  <CopyButton text={item.value} label={item.copyLabel} />
                </div>
              </div>
            ))}
          </div>

          <dl className="divide-y divide-border border-y border-border">
            {tools.map((tool) => (
              <div key={tool.name} className="grid grid-cols-[minmax(0,1fr)] gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
                <dt className="break-all font-mono text-sm">{tool.name}</dt>
                <dd className="text-sm text-muted-foreground">{tool.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
