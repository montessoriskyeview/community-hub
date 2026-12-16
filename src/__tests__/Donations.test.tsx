import { MemoryRouter } from 'react-router-dom';
import { screen } from '@testing-library/react';

import { donationPolicy } from '../config/donationPolicy';
import { PRIMARY_NAVIGATION_ITEMS } from '../i18n/site/navigation';
import { render } from '../utils/testUtils';
import { Donations } from '../views/Donations';

describe('Donations page', () => {
  test('offers a Venmo donation to @MSVABC and the 501(c)(3) footnote', () => {
    render(
      <MemoryRouter>
        <Donations />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Donate' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Donate on Venmo to @MSVABC (opens in a new tab)',
      })
    ).toHaveAttribute('href', donationPolicy.giving.url);
    expect(screen.getByText('@MSVABC')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Montessori Skye View is a 501(c)(3) in progress, soon to be finalized with the IRS.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View co-op programs' })
    ).toHaveAttribute('href', '/schedule');
  });

  test('registers Donate in the primary navigation', () => {
    expect(PRIMARY_NAVIGATION_ITEMS).toContainEqual(
      expect.objectContaining({
        text: 'Donate',
        path: '/donations',
      })
    );
  });
});
