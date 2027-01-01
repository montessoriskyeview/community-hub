import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { GlobalFooter } from '../components/shared/GlobalFooter';
import { privacyPolicy } from '../config/privacyPolicy';
import { FOOTER_SECONDARY_NAVIGATION_ITEMS } from '../i18n/site/navigation';
import { Privacy } from './Privacy';

const bannedMoneyLanguage =
  /\b(tuition|payments?|fees?|billing|pricing|refunds?)\b/i;

describe('Privacy page', () => {
  it('says information is not sold and is used only for the request just made', () => {
    render(
      <MemoryRouter>
        <Privacy />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByText(privacyPolicy.doNotSell)).toBeInTheDocument();
    expect(screen.getByText(privacyPolicy.use)).toBeInTheDocument();
    expect(screen.getByText(privacyPolicy.examples)).toBeInTheDocument();
    expect(screen.getByText(privacyPolicy.nothingElse)).toBeInTheDocument();
    expect(screen.getByText(privacyPolicy.analytics)).toBeInTheDocument();
    expect(screen.getByText(privacyPolicy.tourDraft)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: '(760) 534-0671' }));
    expect(document.body.textContent).not.toMatch(bannedMoneyLanguage);
  });

  it('is linked from the footer', () => {
    expect(FOOTER_SECONDARY_NAVIGATION_ITEMS).toContainEqual(
      expect.objectContaining({
        key: 'privacy',
        text: 'Privacy',
        path: '/privacy',
      })
    );

    render(
      <MemoryRouter>
        <GlobalFooter />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });
});
