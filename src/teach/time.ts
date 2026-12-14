import { ACTIVITIES, SEASON_END, SEASON_START, SLOT_MINUTES, TIME_ZONE } from './config';

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export interface ZonedClock {
  isoDate: string;
  minutes: number;
  weekday: number;
}

export const pad2 = (value: number): string => String(value).padStart(2, '0');

export const isoDate = (year: number, month: number, day: number): string =>
  `${year}-${pad2(month)}-${pad2(day)}`;

export const addDays = (date: string, days: number): string => {
  const [year, month, day] = date.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
};

export const weekdayOf = (date: string): number => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

export const mondayOfWeek = (date: string): string => {
  const weekday = weekdayOf(date);
  const delta = weekday === 0 ? -6 : 1 - weekday;
  return addDays(date, delta);
};

/** Monday of the school week that contains today, or the coming Monday on a weekend. */
export const schoolWeekMonday = (today: string): string => {
  const weekday = weekdayOf(today);
  if (weekday === 0) {
    return addDays(today, 1);
  }
  if (weekday === 6) {
    return addDays(today, 2);
  }
  return mondayOfWeek(today);
};

export const schoolDays = (weekMonday: string): string[] =>
  [0, 1, 2, 3, 4].map(offset => addDays(weekMonday, offset));

export const parseMinutes = (hhmm: string): number => {
  const [hour, minute] = hhmm.split(':').map(Number);
  return hour * 60 + minute;
};

export const zonedClock = (now: Date): ZonedClock => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(now);
  const read = (type: string) =>
    parts.find(part => part.type === type)?.value ?? '';
  let hour = Number(read('hour'));
  if (hour === 24) {
    hour = 0;
  }
  return {
    isoDate: isoDate(Number(read('year')), Number(read('month')), Number(read('day'))),
    minutes: hour * 60 + Number(read('minute')),
    weekday: WEEKDAY_INDEX[read('weekday')] ?? 0,
  };
};

export const slotEnded = (date: string, start: string, now: Date): boolean => {
  const clock = zonedClock(now);
  if (date < clock.isoDate) {
    return true;
  }
  if (date > clock.isoDate) {
    return false;
  }
  return clock.minutes >= parseMinutes(start) + SLOT_MINUTES;
};

export const inSeason = (date: string): boolean =>
  date >= SEASON_START && date <= SEASON_END;

/** First date that can be reserved: the day after tomorrow, in Las Vegas time. */
export const earliestSignupDate = (now: Date): string =>
  addDays(zonedClock(now).isoDate, 2);

export const signupTooSoon = (date: string, now: Date): boolean =>
  date < earliestSignupDate(now);

/** Weekdays in this Monday week that are still in season and at least the day after tomorrow. */
export const visibleDays = (weekMonday: string, now: Date): string[] => {
  const earliest = earliestSignupDate(now);
  return schoolDays(weekMonday).filter(date => {
    if (!inSeason(date) || date < earliest) {
      return false;
    }
    return ACTIVITIES.some(activity =>
      activity.starts.some(start => !slotEnded(date, start, now))
    );
  });
};

export const defaultWeekStart = (now: Date): string | null => {
  const clock = zonedClock(now);
  let monday = schoolWeekMonday(clock.isoDate);
  if (monday < mondayOfWeek(SEASON_START)) {
    monday = mondayOfWeek(SEASON_START);
  }
  while (monday <= SEASON_END) {
    if (visibleDays(monday, now).length > 0) {
      return monday;
    }
    monday = addDays(monday, 7);
  }
  return null;
};

export const adjacentWeek = (
  weekMonday: string,
  direction: -1 | 1,
  now: Date
): string | null => {
  const candidate = addDays(weekMonday, direction * 7);
  if (visibleDays(candidate, now).length === 0) {
    return null;
  }
  return candidate;
};

export const isIsoDate = (date: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const [year, month, day] = date.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
};

export const isWeekMonday = (date: string): boolean =>
  isIsoDate(date) && weekdayOf(date) === 1;

/** Earlier or later school week inside the season, including weeks whose days have passed. */
export const reviewWeekShift = (
  weekMonday: string,
  direction: -1 | 1
): string | null => {
  const candidate = addDays(weekMonday, direction * 7);
  if (candidate < mondayOfWeek(SEASON_START) || candidate > mondayOfWeek(SEASON_END)) {
    return null;
  }
  return candidate;
};

export const formatDayLabel = (date: string): string => {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
};

export const formatTimeLabel = (hhmm: string): string => {
  const minutes = parseMinutes(hhmm);
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${pad2(minute)} ${suffix}`;
};

export const formatSlotRange = (start: string): string => {
  const endMinutes = parseMinutes(start) + SLOT_MINUTES;
  const end = `${pad2(Math.floor(endMinutes / 60))}:${pad2(endMinutes % 60)}`;
  return `${formatTimeLabel(start)}–${formatTimeLabel(end)}`;
};

export const formatHours = (hours: number): string => {
  if (Number.isInteger(hours)) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  }
  return `${hours.toFixed(1)} hours`;
};
