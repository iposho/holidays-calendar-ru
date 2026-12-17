const features = [
  {
    title: 'Мгновенный ответ',
    description: 'Все ответы заранее собраны в статические файлы и раздаются с CDN, без вычислений на сервере.',
  },
  {
    title: 'Данные из постановлений',
    description: 'Переносы выходных сверяются с постановлениями Правительства. Ссылка на документ есть в ответе за год.',
  },
  {
    title: 'Год, месяц или день',
    description: 'Берите весь год одним запросом или уточняйте до конкретной даты.',
  },
  {
    title: 'Календарь и JSON',
    description: 'Тот же набор данных доступен как iCalendar-подписка для Google, Apple и Яндекс Календаря.',
  },
];

export function FeaturesSection() {
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <h2 className="max-w-2xl text-balance text-3xl font-bold tracking-tight md:text-4xl">
          Всё, что нужно для проверки рабочих дней
        </h2>

        <dl className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 md:grid-cols-2">
          {features.map((feature) => (
            <div key={feature.title} className="border-t border-border pt-5">
              <dt className="text-lg font-semibold">{feature.title}</dt>
              <dd className="mt-2 max-w-md text-pretty leading-relaxed text-muted-foreground">
                {feature.description}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
