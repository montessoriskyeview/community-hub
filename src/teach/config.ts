import { ActivityConfig, ActivityId } from './types';

/** School days are interpreted in Las Vegas time. */
export const TIME_ZONE = 'America/Los_Angeles';

/** First Monday of the signup season. */
export const SEASON_START = '2026-12-14';

/** Last Friday of the signup season. */
export const SEASON_END = '2027-06-25';

export const COVERAGE_SPOTS = 2;

/** Half-hour starts from 9:00 through 12:30, ending at 1:00. */
export const MORNING_STARTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

/** Half-hour starts from 1:00 through 3:30, ending at 4:00. */
export const AFTERNOON_STARTS = [
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
];

export const SLOT_MINUTES = 30;

/** Half hours that can be reserved in one confirmation. */
export const MAX_SIGNUP_SLOTS = 8;

/** Public family names on the hours list. Off until we want that list visible. */
export const SHOW_CONTRIBUTOR_NAMES = false;

/** Watch our own store against this budget. Netlify does not publish a total Blobs quota. */
export const STORAGE_BUDGET_BYTES = 10 * 1024 * 1024;

export const PLATFORM_LIMITS = {
  maxObjectBytes: 5 * 1024 * 1024 * 1024,
  maxMetadataBytes: 2 * 1024,
  functionTmpBytes: 500 * 1024 * 1024,
  perObjectLabel: '5 GB per stored object',
  metadataLabel: '2 KB of metadata per object',
  functionTmpLabel:
    'About 500 MB of temporary function disk. Signups are not stored there.',
  budgetLabel: '10 MB budget for this signup store',
  quotaNote:
    'Netlify does not publish a total Blobs storage quota. Function time on credit-based plans draws from the monthly credit pool, and legacy plans meter function calls. This page measures the signup store itself.',
};

const coverage = (
  id: ActivityId,
  label: string,
  description: string
): ActivityConfig => ({
  id,
  label,
  description,
  board: 'coverage',
  spots: COVERAGE_SPOTS,
  starts: MORNING_STARTS,
  needsLesson: true,
});

export const ACTIVITIES: ActivityConfig[] = [
  coverage(
    'preschool',
    'Preschool',
    'Ages 3–5. A signup takes one of the open spots right away.'
  ),
  coverage(
    'lower-elementary',
    'Lower elementary',
    'Grades 1–3. A signup takes one of the open spots right away.'
  ),
  coverage(
    'upper-elementary',
    'Upper elementary',
    'Grades 4–5. A signup takes one of the open spots right away.'
  ),
  {
    id: 'kindergarten',
    label: 'Kindergarten',
    description:
      '9:00–1:00. The director approves these based on what the week needs. Hours count after approval.',
    board: 'request',
    spots: null,
    starts: MORNING_STARTS,
    needsLesson: true,
  },
  {
    id: 'free-time',
    label: 'Structured free time',
    description:
      '1:00–4:00. The director approves these based on what the week needs. Hours count after approval.',
    board: 'request',
    spots: null,
    starts: AFTERNOON_STARTS,
    needsLesson: false,
  },
];

export const ACTIVITY_BY_ID: Record<ActivityId, ActivityConfig> =
  ACTIVITIES.reduce((map, activity) => {
    map[activity.id] = activity;
    return map;
  }, {} as Record<ActivityId, ActivityConfig>);

export const COVERAGE_ACTIVITIES = ACTIVITIES.filter(
  activity => activity.board === 'coverage'
);

export const REQUEST_ACTIVITIES = ACTIVITIES.filter(
  activity => activity.board === 'request'
);
