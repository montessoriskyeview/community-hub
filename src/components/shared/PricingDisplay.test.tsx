import { render, screen } from '@testing-library/react';
import { PricingDisplay } from './PricingDisplay';

const yearly = {
  label: 'Suggested annual donation',
  amount: '$1,200',
  description: 'One gift for the year.',
};

describe('pricing display', () => {
  it('shows descriptions and the default planning note', () => {
    render(
      <PricingDisplay
        yearlyPrice={yearly}
        monthlyOptions={[
          {
            label: 'Monthly donation',
            amount: '$100',
            description: 'Spread across the year.',
          },
          { label: 'Quarterly donation', amount: '$300' },
        ]}
      />
    );

    expect(screen.getByText('One gift for the year.')).toBeInTheDocument();
    expect(screen.getByText('Spread across the year.')).toBeInTheDocument();
    expect(screen.getByText('Quarterly donation')).toBeInTheDocument();
    expect(
      screen.getByText(/Suggested annual donations help simplify planning/)
    ).toBeInTheDocument();
  });

  it('omits missing descriptions and uses a custom note', () => {
    render(
      <PricingDisplay
        yearlyPrice={{ label: 'Suggested annual donation', amount: '$1,200' }}
        monthlyOptions={[{ label: 'Monthly donation', amount: '$100' }]}
        hint="Families choose the rhythm that fits."
      />
    );

    expect(screen.queryByText('One gift for the year.')).not.toBeInTheDocument();
    expect(screen.getByText('Families choose the rhythm that fits.')).toBeInTheDocument();
  });
});
