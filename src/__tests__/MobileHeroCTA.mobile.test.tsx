import React from 'react';
import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { render as testingRender } from '../utils/testUtils';
import { MobileHeroCTA } from '../components/shared/MobileHeroCTA';

const render = (element: React.ReactElement) =>
  testingRender(<MemoryRouter>{element}</MemoryRouter>);

jest.mock('../components/shared/PhoneContact', () => ({
  PhoneContact: ({ children, ...props }: any) => (
    <a href="tel:+1234567890" {...props}>
      {children}
    </a>
  ),
}));

describe('MobileHeroCTA', () => {
  test('offers a tour and a call or text, without a membership menu', () => {
    render(<MobileHeroCTA />);

    expect(screen.getByRole('link', { name: 'Book a tour' })).toHaveAttribute(
      'href',
      '/tour'
    );
    expect(screen.getByRole('link', { name: 'Call/text Hannah' })).toHaveAttribute(
      'href',
      'tel:+1234567890'
    );
    expect(screen.queryByTestId('ExpandMoreIcon')).not.toBeInTheDocument();
    expect(screen.queryByText(/ready to join/i)).not.toBeInTheDocument();
  });
});
