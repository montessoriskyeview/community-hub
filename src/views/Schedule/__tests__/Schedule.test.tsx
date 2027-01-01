import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Schedule } from '../index';
import {
  contributionSentence,
  flexibleHoursLine,
  questionsLine,
  taxSentence,
  workedExamplesSentence,
} from '../../../config/publicCopy';

const ScheduleWithRouter = () => (
  <BrowserRouter>
    <Schedule />
  </BrowserRouter>
);

describe('Schedule Component', () => {
  test('renders the public schedule and contribution table', () => {
    render(<ScheduleWithRouter />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Schedule & Contribution' })
    ).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Part-time' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Part-time' })).toHaveAttribute('href', '/schedule/part-time');
    expect(screen.getByRole('columnheader', { name: 'Full-time' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Full-time' })).toHaveAttribute('href', '/schedule/full-time');
    expect(screen.getByRole('navigation', { name: 'Related pages' })).toBeInTheDocument();
    expect(screen.getByText('Drop-in')).toBeInTheDocument();
    expect(screen.getByText('Mon–Thu, 9:00–1:00')).toBeInTheDocument();
    expect(screen.getByText('Mon–Fri, 8:00–4:00')).toBeInTheDocument();
    expect(screen.getByText('$750 per child/month')).toBeInTheDocument();
    expect(screen.getByText('$1,100 per child/month')).toBeInTheDocument();
    expect(screen.getByText('Hourly suggested donation')).toBeInTheDocument();
    expect(screen.getAllByText(contributionSentence).length).toBeGreaterThan(0);
    expect(screen.getByText(workedExamplesSentence)).toBeInTheDocument();
    expect(screen.getByText(questionsLine)).toBeInTheDocument();
    expect(screen.getByText(flexibleHoursLine)).toBeInTheDocument();
    expect(
      screen.getByText(/Schedules are flexible and we are glad to accommodate families/)
    ).toBeInTheDocument();
    expect(screen.getByText(taxSentence)).toBeInTheDocument();
    expect(
      screen.getByText(/Scroll sideways to see Part-time, Full-time, and Drop-in/)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Scroll the table' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Scroll sideways/ })).toHaveAttribute(
      'tabindex',
      '0'
    );
  });

  test('does not publish removed prices, dates, or Venmo', () => {
    render(<ScheduleWithRouter />);
    const text = document.body.textContent || '';
    expect(text).not.toMatch(/\$25/);
    expect(text).not.toMatch(/\/hour/);
    expect(text).not.toMatch(/\$400/);
    expect(text).not.toMatch(/\$850/);
    expect(text).not.toMatch(/\$587\.50/);
    expect(text).not.toMatch(/Venmo/);
    expect(text).not.toMatch(/September 1/);
    expect(text).not.toMatch(/September 3/);
    expect(text).not.toMatch(/Summer camp/);
    expect(text).not.toMatch(/11:30/);
  });
});
