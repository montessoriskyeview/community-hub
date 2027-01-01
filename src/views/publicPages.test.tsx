import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { nonDiscriminationPolicy } from '../config/nonDiscriminationPolicy';
import {
  area,
  contributionSentence,
  director,
  flexibleHoursFaqAnswer,
  privacySentence,
  taxSentence,
  vettingFaqAnswer,
} from '../config/publicCopy';
import { locationContent } from '../i18n/pages/location';
import { parentInvolvementContent } from '../i18n/pages/parentInvolvement';
import { philosophyContent } from '../i18n/pages/philosophy';
import { reviewContent } from '../i18n/pages/review';
import { TOUR_CONFIRMATION_SENTENCE } from '../tour/copy';
import { Accessibility } from './Accessibility';
import { Contact } from './Contact';
import { Enrollments } from './Enrollments';
import { FaqView } from './FAQ';
import { FarmAnimalTime } from './FarmAnimalTime';
import { Giveaway } from './Giveaway';
import { Location } from './Location';
import { NonDiscriminationPolicy } from './NonDiscriminationPolicy';
import { ParentInvolvement } from './ParentInvolvement';
import { Philosophy } from './Philosophy';
import { Registration } from './Registration';
import { Review } from './Review';

jest.mock('../teach/api', () => ({
  fetchLeaderboard: jest.fn().mockResolvedValue({ leaderboard: [] }),
}));

const renderPage = (page: JSX.Element) =>
  render(<MemoryRouter>{page}</MemoryRouter>);

describe('public visit pages', () => {
  it('introduces Hannah, the campus area, and a tour', () => {
    renderPage(<Contact />);
    expect(screen.getByRole('heading', { level: 1, name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByText(`${director.name}, ${director.role}`)).toBeInTheDocument();
    expect(screen.getByText(area)).toBeInTheDocument();
    expect(screen.getByText(privacySentence)).toBeInTheDocument();
    expect(screen.getByText(TOUR_CONFIRMATION_SENTENCE)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Book a tour' })).toHaveAttribute('href', '/tour');
    expect(screen.getByRole('link', { name: 'Teach with us' })).toHaveAttribute('href', '/teach');
    expect(document.body.textContent).not.toMatch(/\b(tuition|fee|billing)\b/i);
  });

  it('keeps the street address private on the location page', () => {
    renderPage(<Location />);
    expect(screen.getByRole('heading', { level: 1, name: locationContent.heroTitle })).toBeInTheDocument();
    expect(screen.getByText(locationContent.heroDescription)).toBeInTheDocument();
    expect(screen.getByText(privacySentence)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Book a tour' })).toHaveAttribute('href', '/tour');
  });

  it('answers who teaches, what a family contributes, and the tax status', () => {
    renderPage(<FaqView />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Frequently asked questions' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Who teaches my child?' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Are you a private school?' })).not.toBeInTheDocument();
    expect(screen.getByText(vettingFaqAnswer)).toBeInTheDocument();
    expect(screen.getByText(contributionSentence)).toBeInTheDocument();
    expect(screen.getByText(flexibleHoursFaqAnswer)).toBeInTheDocument();
    expect(screen.getByText(taxSentence)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Book a tour' })).toHaveAttribute('href', '/tour');
    expect(screen.getByRole('link', { name: 'Teach with us' })).toHaveAttribute('href', '/teach');
    expect(screen.getByRole('navigation', { name: 'Related pages' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Schedule & Contribution' })).toHaveAttribute(
      'href',
      '/schedule'
    );
    expect(screen.getByRole('link', { name: 'Location' })).toHaveAttribute('href', '/location');
  });

  it('offers registration and enrollment without a street address', () => {
    renderPage(<Registration />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(document.body.textContent).toMatch(/tour/i);
    expect(screen.getAllByRole('link', { name: 'Book a tour' }).length).toBeGreaterThan(0);

    renderPage(<Enrollments />);
    expect(document.body.textContent).toMatch(/enroll/i);
    expect(document.body.textContent).not.toMatch(/\b(tuition|fee)\b/i);
    expect(screen.getAllByRole('link', { name: 'Book a tour' }).length).toBeGreaterThan(0);
  });

  it('states the cooperative philosophy and the nondiscrimination notice', () => {
    renderPage(<Philosophy />);
    expect(screen.getByText(philosophyContent.introTitle)).toBeInTheDocument();
    expect(screen.getByText(philosophyContent.joinText)).toBeInTheDocument();
    expect(screen.getByText(philosophyContent.differenceItems[0])).toBeInTheDocument();

    renderPage(<NonDiscriminationPolicy />);
    expect(screen.getByRole('heading', { name: nonDiscriminationPolicy.noticeTitle })).toBeInTheDocument();
    expect(screen.getByText(nonDiscriminationPolicy.shortStatement)).toBeInTheDocument();
  });

  it('names Farm Animal Time, the community giveaway, and a family review', () => {
    renderPage(<FarmAnimalTime />);
    expect(screen.getByRole('heading', { name: 'Farm Animal Time' })).toBeInTheDocument();
    expect(screen.getByText(/Hands-on time with farm animals/)).toBeInTheDocument();

    renderPage(<Giveaway />);
    expect(screen.getByRole('heading', { name: 'Community Giveaway' })).toBeInTheDocument();
    expect(screen.getByText(/community sharing program/)).toBeInTheDocument();

    renderPage(<Review />);
    expect(screen.getByRole('heading', { name: reviewContent.heroTitle })).toBeInTheDocument();
    expect(screen.getByTitle(reviewContent.formFrameTitle)).toBeInTheDocument();
  });

  it('describes how families take part and how to reach us about access', () => {
    renderPage(<ParentInvolvement />);
    expect(screen.getByRole('heading', { name: parentInvolvementContent.heroTitle })).toBeInTheDocument();
    expect(screen.getByText(parentInvolvementContent.heroDescription)).toBeInTheDocument();
    expect(screen.getByText(/20 hours of volunteer work per semester/)).toBeInTheDocument();
    expect(screen.getByText('Classroom Assistant')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Teach with us' }).length).toBeGreaterThan(0);

    renderPage(<Accessibility />);
    expect(screen.getByRole('heading', { name: 'Accessibility Statement' })).toBeInTheDocument();
    expect(screen.getByText(/WCAG/)).toBeInTheDocument();
    expect(screen.getByText(/accessibility@skyeviewmontessori.com/)).toBeInTheDocument();
  });
});
