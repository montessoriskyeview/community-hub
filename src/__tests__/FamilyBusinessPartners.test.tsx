import { MemoryRouter } from 'react-router-dom';
import { screen } from '@testing-library/react';

import SponsorCard from '../components/family-business-partners/SponsorCard';
import { SPONSOR_TIERS } from '../config/sponsorProgram';
import exampleSponsorRecords from '../data/sponsors.example.json';
import sponsorSchema from '../data/sponsors.schema.json';
import { SPONSORS, getSponsorsByTier } from '../data/sponsors';
import { FOOTER_SECONDARY_NAVIGATION_ITEMS } from '../i18n/site/navigation';
import { ISponsor } from '../types/sponsor';
import { createEmailLink } from '../components/shared/contactUtils';
import { email } from '../config/publicCopy';
import { render } from '../utils/testUtils';
import FamilyBusinessPartners from '../views/FamilyBusinessPartners';

const renderWithRouter = (element: React.ReactElement) =>
  render(<MemoryRouter>{element}</MemoryRouter>);

describe('Montessori Family Business Partners', () => {
  test('asks supporters to email Hannah instead of showing empty tiers', () => {
    renderWithRouter(<FamilyBusinessPartners />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Support Montessori Skye View',
      })
    ).toBeInTheDocument();
    const ask =
      'Interested in supporting Montessori Skye View? Email Hannah at nwlvmontessori@gmail.com.';
    expect(
      screen.getByText((_, node) => {
        const element = node as HTMLElement | null;
        if (!element) {
          return false;
        }
        const childrenMatch = Array.from(element.children).some(
          child => child.textContent === ask
        );
        return element.textContent === ask && !childrenMatch;
      })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: email })).toHaveAttribute(
      'href',
      createEmailLink()
    );
    expect(screen.queryByText(/become our first/i)).not.toBeInTheDocument();
  });

  test('keeps production sponsor data empty until approved records are added', () => {
    expect(SPONSORS).toEqual([]);
    SPONSOR_TIERS.forEach(tier => {
      expect(getSponsorsByTier(tier.id)).toEqual([]);
    });
  });

  test('keeps schema tiers aligned with program tiers', () => {
    const schemaTiers = sponsorSchema.$defs.sponsor.properties.tier.enum;
    expect(schemaTiers).toEqual(
      expect.arrayContaining(SPONSOR_TIERS.map(tier => tier.id))
    );
    expect(schemaTiers).toHaveLength(SPONSOR_TIERS.length);
  });

  test('renders the non-production example through the reusable card', () => {
    const exampleSponsor = exampleSponsorRecords[0] as ISponsor;

    renderWithRouter(
      <SponsorCard sponsor={exampleSponsor} tierName="Community Partner" />
    );

    expect(
      screen.getByRole('heading', { name: exampleSponsor.businessName })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: `${exampleSponsor.businessName} website (opens in a new tab)`,
      })
    ).toHaveAttribute('href', exampleSponsor.websiteUrl);
    expect(
      screen.getByRole('img', {
        name: `${exampleSponsor.businessName} logo`,
      })
    ).toBeInTheDocument();
  });

  test('keeps the sponsor ask off the footer navigation', () => {
    expect(FOOTER_SECONDARY_NAVIGATION_ITEMS).not.toContainEqual(
      expect.objectContaining({
        path: '/family-business-partners',
      })
    );
  });
});
