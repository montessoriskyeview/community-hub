import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { fullTimeSchedule, partTimeSchedule } from '../../../config/publicCopy';
import { FullTimeLanding } from '../FullTimeLanding';
import { PartTimeLanding } from '../PartTimeLanding';
import {
  FULL_TIME_SCHEDULE_ITEMS,
  PART_TIME_SCHEDULE_ITEMS,
  SCHEDULE_ITEMS,
  YEARLY_SCHEDULE_ITEMS,
} from '../items';

describe('schedule program pages', () => {
  test('full-time landing shows the published day and suggested donation', () => {
    render(
      <MemoryRouter>
        <FullTimeLanding />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Full-time' })).toBeInTheDocument();
    expect(
      screen.getByText(
        `${fullTimeSchedule.schedule}. ${fullTimeSchedule.donation}. ${fullTimeSchedule.bestFor}`
      )
    ).toBeInTheDocument();
    expect(screen.getByText('$750 per child/month')).toBeInTheDocument();
    expect(screen.getByText('$1,100 per child/month')).toBeInTheDocument();
    expect(screen.getByText('Hourly suggested donation')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/tuition|\/hour/i);
  });

  test('part-time landing shows the published morning and suggested donation', () => {
    render(
      <MemoryRouter>
        <PartTimeLanding />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Part-time' })).toBeInTheDocument();
    expect(
      screen.getByText(
        `${partTimeSchedule.schedule}. ${partTimeSchedule.donation}. ${partTimeSchedule.bestFor}`
      )
    ).toBeInTheDocument();
  });
});

describe('daily and yearly schedule items', () => {
  test('full-time runs from early care through dismissal and part-time ends at pickup', () => {
    expect(FULL_TIME_SCHEDULE_ITEMS[0]).toMatchObject({
      startTime: '8am',
      title: 'Supervised Care',
    });
    expect(FULL_TIME_SCHEDULE_ITEMS[FULL_TIME_SCHEDULE_ITEMS.length - 1]).toMatchObject({
      startTime: '3:30pm',
      endTime: '4pm',
      title: 'Dismissal & Aftercare',
    });
    expect(PART_TIME_SCHEDULE_ITEMS[0].startTime).toBe('9am');
    expect(PART_TIME_SCHEDULE_ITEMS[PART_TIME_SCHEDULE_ITEMS.length - 1]).toMatchObject({
      startTime: '12pm',
      endTime: '1pm',
    });
    expect(PART_TIME_SCHEDULE_ITEMS.map(item => item.title)).toEqual([
      'Arrival & Greetings',
      'Core Academics',
      'Movement & Mindfulness',
      'Deep Dives',
      'Lunch & Social',
    ]);
    expect(SCHEDULE_ITEMS).toBe(FULL_TIME_SCHEDULE_ITEMS);
    FULL_TIME_SCHEDULE_ITEMS.forEach(item => {
      expect(item.detail.length).toBeGreaterThan(0);
    });
  });

  test('the yearly list names each break and a single-day holiday', () => {
    const thanksgiving = YEARLY_SCHEDULE_ITEMS.find(item => item.detail.startsWith('Thanksgiving'));
    const nevadaDay = YEARLY_SCHEDULE_ITEMS.find(item => item.detail.startsWith('Nevada Day'));
    expect(thanksgiving).toMatchObject({
      startDate: 'November 28',
      endDate: 'November 29',
    });
    expect(nevadaDay?.endDate).toBeUndefined();
    expect(YEARLY_SCHEDULE_ITEMS[0].detail).toBe('First day of learning center');
    expect(YEARLY_SCHEDULE_ITEMS[YEARLY_SCHEDULE_ITEMS.length - 1].detail).toMatch(/summer/);
  });
});
