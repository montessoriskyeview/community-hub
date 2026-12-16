import { SLOT_MINUTES } from './config';
import { pad2, parseMinutes, weekdayOf } from './time';
import { SignupSlot } from './types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

interface Block {
  date: string;
  start: number;
  end: number;
}

const formatMinutes = (minutes: number): string => {
  const hour24 = Math.floor(minutes / 60) % 24;
  const minute = ((minutes % 60) + 60) % 60;
  const suffix = hour24 >= 12 ? 'pm' : 'am';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return minute === 0 ? `${hour12}${suffix}` : `${hour12}:${pad2(minute)}${suffix}`;
};

export const formatDayCompact = (date: string): string => {
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  return `${WEEKDAYS[weekdayOf(date)]} ${MONTHS[month - 1]} ${day}`;
};

/** Contiguous half hours on one day, using the first start and the last end. */
export const slotBlocks = (slots: SignupSlot[]): Block[] => {
  const byDay = new Map<string, number[]>();
  slots.forEach(slot => {
    const starts = byDay.get(slot.date) ?? [];
    starts.push(parseMinutes(slot.start));
    byDay.set(slot.date, starts);
  });
  const blocks: Block[] = [];
  Array.from(byDay.keys())
    .sort()
    .forEach(date => {
      const starts = Array.from(new Set(byDay.get(date) ?? [])).sort((a, b) => a - b);
      starts.forEach(start => {
        const previous = blocks[blocks.length - 1];
        if (previous && previous.date === date && previous.end === start) {
          previous.end = start + SLOT_MINUTES;
          return;
        }
        blocks.push({ date, start, end: start + SLOT_MINUTES });
      });
    });
  return blocks;
};

export const beautifyBlock = (block: Block): string =>
  `${formatDayCompact(block.date)} ${formatMinutes(block.start)}-${formatMinutes(block.end)}`;

/** One pretty range per contiguous block, first time through last time. */
export const beautifyGroups = (slots: SignupSlot[]): string[] =>
  slotBlocks(slots).map(beautifyBlock);

export const beautifySlots = (slots: SignupSlot[]): string =>
  beautifyGroups(slots).join(', ');

/** True when one day has a gap. The same hours on other days do not count. */
export const hasSameDayGap = (slots: SignupSlot[]): boolean => {
  const runs = new Map<string, number>();
  slotBlocks(slots).forEach(block => {
    runs.set(block.date, (runs.get(block.date) ?? 0) + 1);
  });
  return Array.from(runs.values()).some(count => count > 1);
};

export const directorSignupMessage = (
  claims: Array<{
    name: string;
    email: string;
    date: string;
    start: string;
    status: string;
  }>
): string => {
  if (claims.length === 0) {
    return '';
  }
  const verb = claims.every(claim => claim.status === 'confirmed')
    ? 'confirmed'
    : 'requested';
  return `Sign up ${verb} - ${claims[0].name} - ${claims[0].email} - ${beautifySlots(claims)}`;
};

export const directorCancelMessage = (claim: {
  name: string;
  email: string;
  date: string;
  start: string;
}): string =>
  `Sign up cancelled - ${claim.name} - ${claim.email} - ${beautifySlots([claim])}`;

export const directorScreeningMessage = (record: {
  name: string;
  email: string;
  phone: string;
  ages: string;
  availability: string;
  experience: string;
}): string =>
  `Teaching interest - ${record.name} - ${record.email} - ${record.phone} - ${record.ages} - ${record.availability} - ${record.experience}`;
