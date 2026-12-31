import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RelatedPages from './RelatedPages';

describe('RelatedPages', () => {
  it('links each page by its name', () => {
    render(<RelatedPages paths={['/schedule/full-time', '/location']} />, {
      wrapper: MemoryRouter,
    });
    expect(screen.getByRole('navigation', { name: 'Related pages' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Full-time' })).toHaveAttribute(
      'href',
      '/schedule/full-time'
    );
    expect(screen.getByRole('link', { name: 'Location' })).toHaveAttribute('href', '/location');
  });
});
