import { render, screen } from '@testing-library/react';
import { NestedListItem } from './NestedListItem';

describe('nested list item', () => {
  it('shows one line when the description is a sentence', () => {
    render(<NestedListItem title="Materials" description="Children choose their work." />);

    expect(screen.getByText('Materials')).toBeInTheDocument();
    expect(screen.getByText('Children choose their work.')).toBeInTheDocument();
  });

  it('shows each line when the description is a list', () => {
    render(<NestedListItem title="Materials" description={['Beads', 'Maps']} />);

    expect(screen.getByText('Beads')).toBeInTheDocument();
    expect(screen.getByText('Maps')).toBeInTheDocument();
  });
});
