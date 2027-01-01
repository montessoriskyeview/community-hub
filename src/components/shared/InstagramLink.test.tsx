import { render, screen } from '@testing-library/react';
import { instagramUrl, organizationName } from '../../config/publicCopy';
import InstagramLink from './InstagramLink';

describe('InstagramLink', () => {
  it('links the header logo to the Instagram profile', () => {
    render(<InstagramLink />);
    const link = screen.getByRole('link', {
      name: `${organizationName} on Instagram (opens in a new tab)`,
    });
    expect(link).toHaveAttribute('href', instagramUrl);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'me noopener noreferrer');
  });

  it('shows the Instagram name beside the logo', () => {
    render(<InstagramLink variant="labeled" />);
    expect(screen.getByText('Instagram')).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: `${organizationName} on Instagram (opens in a new tab)`,
      })
    ).toHaveAttribute('href', instagramUrl);
  });
});
