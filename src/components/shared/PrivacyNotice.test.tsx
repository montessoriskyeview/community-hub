import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { privacyFormNotice } from '../../config/privacyPolicy';
import { PrivacyNotice } from './PrivacyNotice';

describe('privacy notice', () => {
  it('keeps the light treatment by default', () => {
    render(
      <MemoryRouter>
        <PrivacyNotice />
      </MemoryRouter>
    );

    const notice = screen.getByRole('note');
    expect(notice).toHaveClass('privacy-notice');
    expect(notice).not.toHaveClass('privacy-notice-on-dark');
    expect(screen.getByText(privacyFormNotice)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });

  it('uses the dark treatment on a dark panel', () => {
    render(
      <MemoryRouter>
        <PrivacyNotice onDark />
      </MemoryRouter>
    );

    expect(screen.getByRole('note')).toHaveClass('privacy-notice-on-dark');
  });
});
