import { render, screen } from '@testing-library/react';
import { StyleGuidePage } from './StyleGuidePage';

describe('StyleGuidePage', () => {
  it('shows all four palettes and the shared white exceptions', () => {
    render(<StyleGuidePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Style guide' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Palette 01: Earth & Foundation' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Palette 02: Woodland & Wonder' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Palette 03: Desert Bloom' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Palette 04: Harvest & Hearth' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Primary button' })).toHaveLength(
      4
    );
    expect(screen.getAllByLabelText('Name')).toHaveLength(4);
    expect(screen.getByLabelText('Form input')).toHaveValue('Always white');
  });
});
