import { OPENING_LINES } from './repertoire';
import {
  NEW_LINES_PER_DAY,
  REVIEW_BACKLOG_LIMIT,
  buildQueue,
  lineLabel,
  recordResult,
} from './progress';
import { ILineProgress } from './types';

const start = new Date(2026, 11, 10, 9, 0, 0).getTime();
const laterSameDay = new Date(2026, 11, 10, 18, 0, 0).getTime();
const nextDay = new Date(2026, 11, 11, 9, 0, 0).getTime();
const thirdDay = new Date(2026, 11, 13, 9, 0, 0).getTime();

describe('opening progress', () => {
  it('introduces three new lines and holds the rest', () => {
    const queue = buildQueue(OPENING_LINES, {}, start);
    expect(queue).toHaveLength(NEW_LINES_PER_DAY);
    expect(queue.map(line => line.id)).toEqual(
      OPENING_LINES.slice(0, NEW_LINES_PER_DAY).map(line => line.id)
    );
  });

  it('puts due reviews ahead of new lines', () => {
    const progress: Record<string, ILineProgress> = {
      [OPENING_LINES[5].id]: {
        streak: 1,
        lapses: 0,
        dueAt: start - 1000,
        reviews: 1,
      },
    };
    const queue = buildQueue(OPENING_LINES, progress, start);
    expect(queue[0].id).toBe(OPENING_LINES[5].id);
    expect(queue).toHaveLength(1 + NEW_LINES_PER_DAY);
  });

  it('skips new lines when the review backlog is long', () => {
    const progress: Record<string, ILineProgress> = {};
    OPENING_LINES.slice(0, REVIEW_BACKLOG_LIMIT).forEach(line => {
      progress[line.id] = {
        streak: 1,
        lapses: 0,
        dueAt: start - 1000,
        reviews: 1,
      };
    });
    const queue = buildQueue(OPENING_LINES, progress, start);
    expect(queue).toHaveLength(REVIEW_BACKLOG_LIMIT);
    expect(queue.every(line => progress[line.id])).toBe(true);
  });

  it('scores a correct line once per day and marks it known on day three', () => {
    const first = recordResult(undefined, true, start);
    expect(first.applied).toBe(true);
    expect(first.progress.streak).toBe(1);
    expect(lineLabel(first.progress, start)).toBe('Learning');

    const repeat = recordResult(first.progress, true, laterSameDay);
    expect(repeat.applied).toBe(false);
    expect(repeat.progress.streak).toBe(1);

    const second = recordResult(first.progress, true, nextDay);
    expect(second.applied).toBe(true);
    expect(second.progress.streak).toBe(2);
    expect(lineLabel(second.progress, nextDay)).toBe('Learning');

    const third = recordResult(second.progress, true, thirdDay);
    expect(third.progress.streak).toBe(3);
    expect(lineLabel(third.progress, thirdDay)).toBe('Known');
  });

  it('resets a miss and brings the line back soon', () => {
    const learned = recordResult(undefined, true, start);
    const missed = recordResult(learned.progress, false, nextDay);
    expect(missed.progress.streak).toBe(0);
    expect(missed.progress.lapses).toBe(1);
    expect(lineLabel(missed.progress, nextDay + 3 * 60 * 1000)).toBe('Due');
  });
});
