import { render, screen } from '@testing-library/react';
import { Logo } from './Logo';

describe('logo', () => {
  it('draws the mark', () => {
    render(<Logo />);

    expect(screen.getByRole('img', { name: 'Montessori Skye View' })).toContainHTML(
      'fill="var(--accent)"'
    );
  });
});
