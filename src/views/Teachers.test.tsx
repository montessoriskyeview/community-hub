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
        'Hannah Olsen, our Director and a mother of four, screens every volunteer teacher personally. New volunteers teach their first few classes supervised.'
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
