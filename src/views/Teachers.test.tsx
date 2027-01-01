import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Teachers } from './Teachers';

describe('Teachers page', () => {
  it('shows who is with the children, credential labels, and hides Mrs. Ally', () => {
    render(
      <MemoryRouter>
        <Teachers />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Who is with your children?' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'While we have a handful of regular parent volunteers in our classrooms, each class is taught by the same teacher each day. Each of our classrooms has a qualified teacher with teaching experience in CCSD or similar districts.'
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Certifications')).toBeInTheDocument();
    expect(screen.getByText('First aid training')).toBeInTheDocument();
    expect(screen.getByText('5+ years as a professional educator')).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('Mrs. Ally');
    expect(screen.getByRole('link', { name: 'Teach with us' })).toHaveAttribute('href', '/teach');
    expect(screen.getByRole('link', { name: 'Book a tour' })).toHaveAttribute('href', '/tour');
  });
});
