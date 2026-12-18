import { fireEvent, render, screen } from '@testing-library/react';
import { CollapseContainer } from './CollapseContainer';

describe('collapse container', () => {
  it('toggles from the keyboard and leaves other keys alone', () => {
    render(
      <CollapseContainer
        title="Materials"
        content="Children choose their work."
        testId="materials"
      />
    );

    const button = screen.getByRole('button', { name: /expand materials/i });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Children choose their work.')).toBeInTheDocument();

    fireEvent.keyDown(button, { key: 'Enter' });
    expect(button).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(button, { key: ' ' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    fireEvent.keyDown(button, { key: 'Tab' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders element content and builds an id when no test id is passed', () => {
    render(
      <CollapseContainer
        title="Hours"
        content={<p>Mornings</p>}
        defaultExpanded
      />
    );

    const button = screen.getByRole('button', { name: /collapse hours/i });
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button.getAttribute('aria-controls')).toMatch(/^collapse-/);
    expect(screen.getByText('Mornings')).toBeInTheDocument();
  });
});
