import {
  today, describeDay, countWorkingDaysBetween, addWorkingDays, nextDaysOff,
} from '../dayQueries';
import { generateMonths } from '../generateMonths';
import { availableYears } from '../availableYears';

describe('запросы по датам', () => {
  it('считает сегодня по Москве', () => {
    expect(today(new Date('2026-12-31T22:00:00Z'))).toBe('2027-01-01');
  });

  it('называет перенесенный выходной', () => {
    expect(describeDay('2026-01-09')).toEqual({
      date: '2026-01-09', isWorkingDay: false, isShortDay: false, name: 'Перенесенный выходной с 3 января',
    });
  });

  it.each(availableYears())('сумма за %i год совпадает с суммой по месяцам', (year) => {
    const months = generateMonths(year);
    const total = countWorkingDaysBetween(`${year}-01-01`, `${year}-12-31`);
    expect(total.workingDays).toBe(months.reduce((sum, m) => sum + m.workingDays, 0));
    expect(total.workingHours40).toBe(months.reduce((sum, m) => sum + m.workingHours, 0));
  });

  it('прибавляет и вычитает рабочие дни через новогодние каникулы', () => {
    expect(addWorkingDays('2025-12-30', 1).date).toBe('2026-01-12');
    expect(addWorkingDays('2026-01-12', -1).date).toBe('2025-12-30');
    expect(addWorkingDays('2026-01-01', 0).date).toBe('2026-01-01');
  });

  it('возвращает блок выходных целиком, даже если начать с его середины', () => {
    const [period] = nextDaysOff('2026-01-05', 3, 1);
    expect(period).toMatchObject({ from: '2025-12-31', to: '2026-01-11', length: 12 });
  });

  it('отклоняет несуществующие даты и даты вне диапазона', () => {
    expect(() => describeDay('2026-02-30')).toThrow('Invalid date');
    expect(() => describeDay('2022-12-31')).toThrow('out of available range');
    expect(() => addWorkingDays('2027-12-30', 100)).toThrow('out of available range');
    expect(() => countWorkingDaysBetween('2026-02-01', '2026-01-01')).toThrow('later than');
  });
});
