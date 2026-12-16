import { MemoryRouter } from 'react-router-dom';
import { screen } from '@testing-library/react';

import { taxSentence } from '../config/publicCopy';
import { render } from '../utils/testUtils';
import { Donations } from '../views/Donations';

describe('Donations page', () => {
  test('points families to the schedule and the pending tax sentence', () => {
    render(
      <MemoryRouter>
        <Donations />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Family contribution' })
    ).toBeInTheDocument();
    expect(screen.getByText(taxSentence)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View Schedule & Contribution' })
    ).toHaveAttribute('href', '/schedule');
    expect(document.body.textContent).not.toMatch(/Venmo/);
    expect(document.body.textContent).not.toMatch(/currently tax-deductible/);
  });
});
