import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import {
  DATA_RANGE, today, describeDay, countWorkingDaysBetween, addWorkingDays, nextDaysOff,
} from '@/helpers/dayQueries';
import packageJson from '../../../../package.json';

// MCP-сервер (Streamable HTTP, без сессий): расчеты по датам, которые моделям трудно сделать по REST API

const date = z.string().describe(`Date as YYYY-MM-DD, available range ${DATA_RANGE}`);
const optionalDate = date.optional().describe(`Date as YYYY-MM-DD (${DATA_RANGE}). Defaults to today in Moscow`);

const reply = (compute: () => unknown) => {
  try {
    return { content: [{ type: 'text' as const, text: JSON.stringify(compute()) }] };
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return { content: [{ type: 'text' as const, text: error.message }], isError: true };
  }
};

const annotations = { readOnlyHint: true, openWorldHint: false };

const handler = createMcpHandler(
  (server) => {
    server.registerTool('check_day', {
      title: 'Рабочий ли день',
      description: 'Is a date a working day in Russia (official production calendar)? '
        + 'Also tells if it is a shortened pre-holiday day and names the holiday or transferred day off.',
      inputSchema: z.object({ date: optionalDate }),
      annotations,
    }, (args) => reply(() => describeDay(args.date ?? today())));

    server.registerTool('count_working_days', {
      title: 'Рабочие дни за период',
      description: 'Count working days, days off and working hours (40-hour week) in Russia between two dates, both inclusive.',
      inputSchema: z.object({ from: date, to: date }),
      annotations,
    }, ({ from, to }) => reply(() => countWorkingDaysBetween(from, to)));

    server.registerTool('add_working_days', {
      title: 'Дата через N рабочих дней',
      description: 'Find the date N Russian working days after (or before, if negative) a date. '
        + 'The start date itself is not counted. Use for contract, payment and delivery deadlines.',
      inputSchema: z.object({ date: optionalDate, days: z.number().int().min(-1500).max(1500) }),
      annotations,
    }, (args) => reply(() => addWorkingDays(args.date ?? today(), args.days)));

    server.registerTool('next_days_off', {
      title: 'Ближайшие выходные',
      description: 'List upcoming periods of consecutive days off in Russia. Set min_length to 3 or more to find long holidays.',
      inputSchema: z.object({
        from: optionalDate,
        min_length: z.number().int().min(1).max(31)
          .default(1),
        limit: z.number().int().min(1).max(20)
          .default(3),
      }),
      annotations,
    }, (args) => reply(() => nextDaysOff(args.from ?? today(), args.min_length, args.limit)));
  },
  { serverInfo: { name: 'holidays-calendar-ru', version: packageJson.version } },
);

const MAX_BODY_LENGTH = 4096;

const reject = (status: number, message: string) => Response.json(
  { jsonrpc: '2.0', error: { code: -32600, message }, id: null },
  { status },
);

// Один HTTP-запрос — один вызов: пачка (до 100 сообщений) обходила бы лимит запросов в Vercel Firewall
export const POST = async (request: Request) => {
  const body = await request.clone().text();
  if (body.length > MAX_BODY_LENGTH) return reject(413, 'Request body is too large');
  if (body.trimStart().startsWith('[')) return reject(400, 'Batch requests are not supported');
  return handler(request);
};

export { handler as GET, handler as DELETE };
