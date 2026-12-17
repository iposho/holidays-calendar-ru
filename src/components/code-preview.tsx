'use client';

import {
  useState, useMemo, useEffect, createElement, Fragment, type ReactNode,
} from 'react';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import { CopyButton } from '@/components/copy-button';
import { cn } from '@/lib/utils';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('bash', bash);

// Превращает HTML из highlight.js в React-элементы: так не нужен dangerouslySetInnerHTML,
// а текст кода экранируется самим React
const toReactNodes = (nodes: NodeListOf<ChildNode>): ReactNode[] => Array.from(nodes).map((node) => {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const element = node as Element;
  return createElement(
    'span',
    { className: element.getAttribute('class') ?? undefined },
    ...toReactNodes(element.childNodes),
  );
});

// Дети передаются аргументами, а не массивом, поэтому key не нужен
const htmlToReact = (html: string): ReactNode => createElement(
  Fragment,
  null,
  ...toReactNodes(new DOMParser().parseFromString(html, 'text/html').body.childNodes),
);

const codeExamples = [
  {
    lang: 'JavaScript',
    language: 'javascript',
    code: '// Праздничные дни на 2027 год\n'
      + 'fetch(\'https://calendar.kuzyak.in/api/calendar/2027/holidays\')\n'
      + '  .then(res => res.json())\n'
      + '  .then(data => {\n'
      + '    console.log(\'Праздничные дни:\', data.holidays);\n'
      + '  });',
  },
  {
    lang: 'Python',
    language: 'python',
    code: 'import requests\n\n'
      + '# Запрос данных для конкретного месяца\n'
      + 'url = "https://calendar.kuzyak.in/api/calendar/2026/05"\n'
      + 'response = requests.get(url)\n\n'
      + 'if response.status_code == 200:\n'
      + '    data = response.json()\n'
      + '    print(f"Рабочих дней в мае: {data[\'month\'][\'workingDays\']}")',
  },
  {
    lang: 'cURL',
    language: 'bash',
    code: '# Проверка статуса конкретного дня\n'
      + 'curl -X GET \\\n'
      + '  "https://calendar.kuzyak.in/api/calendar/2026/01/09" \\\n'
      + '  -H "Accept: application/json"',
  },
];

export function CodePreview() {
  const [activeTab, setActiveTab] = useState(0);
  const [hljsLoaded, setHljsLoaded] = useState(false);

  useEffect(() => {
    // Инициализация highlight.js после монтирования компонента
    setHljsLoaded(true);
  }, []);

  const highlightedCode = useMemo((): ReactNode => {
    if (!hljsLoaded) return codeExamples[activeTab].code;

    const example = codeExamples[activeTab];
    try {
      if (hljs.getLanguage(example.language)) {
        const result = hljs.highlight(example.code, { language: example.language });
        return htmlToReact(result.value);
      }
      const result = hljs.highlightAuto(example.code);
      return htmlToReact(result.value);
    } catch (e) {
      // Highlight.js error - fallback to plain text
      return example.code;
    }
  }, [activeTab, hljsLoaded]);

  return (
    <section id="examples" className="mx-auto max-w-6xl scroll-mt-14 px-5 py-16 md:px-8 md:py-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">
            Подключение за пару строк
          </h2>
          <p className="mt-4 max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Ключи и авторизация не нужны. Отправьте GET-запрос и разберите JSON.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-code-bg text-code-fg">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
            <div role="tablist" aria-label="Язык примера" className="flex gap-1">
              {codeExamples.map((example, index) => (
                <button
                  key={example.language}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === index}
                  onClick={() => setActiveTab(index)}
                  className={cn(
                    'cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    activeTab === index
                      ? 'bg-white/12 text-white'
                      : 'text-code-fg/60 hover:text-white',
                  )}
                >
                  {example.lang}
                </button>
              ))}
            </div>
            <CopyButton
              text={codeExamples[activeTab].code}
              label="Скопировать код"
              className="text-code-fg/70 hover:bg-white/10 hover:text-white"
            />
          </div>

          <pre className="min-h-[200px] overflow-x-auto p-5" role="tabpanel">
            <code className="block font-mono text-sm leading-relaxed">
              {highlightedCode}
            </code>
          </pre>
        </div>
      </div>
    </section>
  );
}
