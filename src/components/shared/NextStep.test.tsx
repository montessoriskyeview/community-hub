import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NextStep } from './NextStep';

const renderNextStep = (track: 'family' | 'teach' | 'both', lead?: 'tour' | 'teach') =>
  render(
    <MemoryRouter>
      <NextStep track={track} ctaLocation="test" lead={lead} />
    </MemoryRouter>
  );

describe('NextStep', () => {
  it('offers a tour, phone, and email for families', () => {
    renderNextStep('family');
    expect(screen.getByRole('heading', { level: 2, name: 'Tour and contact' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Book a tour' })).toHaveAttribute('href', '/tour');
    expect(screen.getByRole('link', { name: 'Call Skye View' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'nwlvmontessori@gmail.com' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Teach with us' })).not.toBeInTheDocument();
  });

  it('offers teaching first on volunteer pages', () => {
    renderNextStep('both', 'teach');
    const links = screen.getAllByRole('link').map(link => link.textContent);
    expect(links.indexOf('Teach with us')).toBeLessThan(links.indexOf('Book a tour'));
    expect(screen.getByRole('link', { name: 'Teach with us' })).toHaveAttribute('href', '/teach');
  });
});
