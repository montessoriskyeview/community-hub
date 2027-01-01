import { MemoryRouter } from 'react-router-dom';
import { screen } from '@testing-library/react';

import exampleSponsorRecords from '../data/sponsors.example.json';
import { ISponsor } from '../types/sponsor';
import { createEmailLink } from '../components/shared/contactUtils';
import { email, homeHeroTitle } from '../config/publicCopy';
import { render } from '../utils/testUtils';

import SponsorDirectory from '../components/family-business-partners/SponsorDirectory';
import { Home } from '../views/Home';
import FamilyBusinessPartners from '../views/FamilyBusinessPartners';

const exampleSponsor = exampleSponsorRecords[0] as ISponsor;

jest.mock('../data/sponsors', () => {
  const records = require('../data/sponsors.example.json');

  return {
    SPONSORS: records,
    hasSponsors: () => true,
    getFeaturedSponsors: () =>
      records.filter((sponsor: { featured: boolean }) => sponsor.featured),
    getSponsorsByTier: (tier: string) =>
      records.filter((sponsor: { tier: string }) => sponsor.tier === tier),
  };
});

const renderWithRouter = (element: React.ReactElement) =>
  render(<MemoryRouter>{element}</MemoryRouter>);

describe('Family Business Partners layout with listings', () => {
  test('asks supporters to email us and does not show empty tiers', () => {
    renderWithRouter(<FamilyBusinessPartners />);

    const ask =
      'Interested in supporting Montessori Skye View Cooperative? Email us at nwlvmontessori@gmail.com.';
    expect(
      screen.getByText((_, element) => element?.textContent === ask, {
        selector: 'p',
      })
    ).toBeInTheDocument();
    screen.getAllByRole('link', { name: email }).forEach(link => {
      expect(link).toHaveAttribute('href', createEmailLink());
    });
    expect(screen.queryByRole('link', { name: /become a sponsor/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: exampleSponsor.businessName })
    ).not.toBeInTheDocument();
  });

  test('keeps sponsor listings off the homepage', () => {
    renderWithRouter(<Home />);

    expect(
      screen.queryByRole('heading', { name: exampleSponsor.businessName })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: homeHeroTitle,
      })
    ).toBeInTheDocument();
  });

  test('keeps empty-tier CTAs after listings in the reusable directory', () => {
    renderWithRouter(
      <>
        <SponsorDirectory
          showDetails={false}
          includeEmptyTiers={false}
          headingIdPrefix="populated"
        />
        <SponsorDirectory
          showDetails={false}
          includePopulatedTiers={false}
          headingIdPrefix="empty"
        />
      </>
    );

    const listing = screen.getByRole('heading', {
      name: exampleSponsor.businessName,
    });
    const emptyCta = screen.getByRole('link', {
      name: /become our first founding partner sponsor/i,
    });

    expect(
      listing.compareDocumentPosition(emptyCta) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
