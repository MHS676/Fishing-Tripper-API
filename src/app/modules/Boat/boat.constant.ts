import { eachDayOfInterval, format } from 'date-fns';

export const getWeekdaysBetweenDates = (start: Date, end: Date): string[] => {
  const days = eachDayOfInterval({ start, end });
  const weekdays = days.map(date => format(date, 'EEEE'));
  return Array.from(new Set(weekdays));
};
