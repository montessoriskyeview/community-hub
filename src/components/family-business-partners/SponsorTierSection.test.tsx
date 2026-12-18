import { render, screen } from '@testing-library/react';
import { SPONSOR_FORM_URL, SPONSOR_TIERS } from '../../config/sponsorProgram';
import { ISponsor } from '../../types/sponsor';
import SponsorTierSection from './SponsorTierSection';

const tier = SPONSOR_TIERS[0];

const sponsor: ISponsor = {
  id: 'ada-books',
  businessName: 'Ada Books',
  tier: tier.id,
  category: 'Books',
  description: 'A family bookshop.',
  featured: false,
  sortOrder: 1,
};

const invite = `Become our first ${tier.name} sponsor!`;

describe('sponsor tier section', () => {
  it('lists acknowledgements and invites the first sponsor when the tier is empty', () => {
    render(<SponsorTierSection tier={tier} sponsors={[]} />);

    expect(screen.getByRole('heading', { name: tier.name })).toHaveAttribute(
      'id',
      `partner-directory-${tier.id}`
    );
    expect(screen.getByText(new RegExp(tier.suggestedAnnualContribution))).toBeInTheDocument();
    tier.acknowledgements.forEach(acknowledgement => {
      expect(screen.getByText(acknowledgement)).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: invite })).toHaveAttribute('href', SPONSOR_FORM_URL);
  });

  it('shows sponsor cards together with the contribution details', () => {
    render(<SponsorTierSection tier={tier} sponsors={[sponsor]} />);

    expect(screen.getByText('Ada Books')).toBeInTheDocument();
    expect(screen.getByText(/Suggested annual contribution/)).toBeInTheDocument();
  });

  it('shows sponsor cards without the contribution details', () => {
    render(
      <SponsorTierSection
        tier={tier}
        sponsors={[sponsor]}
        showDetails={false}
        headingIdPrefix="supporters"
      />
    );

    expect(screen.getByRole('heading', { name: tier.name })).toHaveAttribute(
      'id',
      `supporters-${tier.id}`
    );
    expect(screen.getByText('Ada Books')).toBeInTheDocument();
    expect(screen.queryByText(/Suggested annual contribution/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: invite })).not.toBeInTheDocument();
  });

  it('hides populated listings and still invites a sponsor for an empty tier', () => {
    const { rerender } = render(
      <SponsorTierSection tier={tier} sponsors={[sponsor]} showListings={false} />
    );

    expect(screen.queryByText('Ada Books')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: invite })).not.toBeInTheDocument();

    rerender(
      <SponsorTierSection tier={tier} sponsors={[sponsor]} showPopulatedListings={false} />
    );
    expect(screen.queryByText('Ada Books')).not.toBeInTheDocument();

    rerender(
      <SponsorTierSection
        tier={tier}
        sponsors={[]}
        showDetails={false}
        showPopulatedListings={false}
      />
    );
    expect(screen.getByRole('link', { name: invite })).toBeInTheDocument();
    expect(screen.queryByText(/Suggested annual contribution/)).not.toBeInTheDocument();
  });
});
