import { render, screen } from '@testing-library/react';
import { statusBanner } from '../../config/publicCopy';
import { StatusBanner } from './StatusBanner';

describe('StatusBanner', () => {
  it('stays hidden on public pages', () => {
    const { container } = render(<StatusBanner />);

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByText(statusBanner)).not.toBeInTheDocument();
  });
});
