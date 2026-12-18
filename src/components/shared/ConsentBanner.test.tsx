import { fireEvent, render, screen } from '@testing-library/react';
import { ConsentBanner } from './ConsentBanner';
import { clearConsentDecisionForTests, getConsent } from '../../utils/performance';

describe('consent banner', () => {
  beforeEach(() => {
    clearConsentDecisionForTests();
  });

  it('accepts all cookies, then a custom choice, and remembers the decision', () => {
    const onConsentUpdate = jest.fn();
    render(<ConsentBanner onConsentUpdate={onConsentUpdate} />);

    fireEvent.click(screen.getByRole('button', { name: 'Learn more about cookies' }));
    expect(screen.getByText(/Privacy & Cookie Preferences/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(onConsentUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ analytics: true, ads: true, marketing: true, decided: true })
    );
    expect(getConsent().decided).toBe(true);

    clearConsentDecisionForTests();
    render(<ConsentBanner />);
    fireEvent.click(screen.getByRole('button', { name: 'Learn more about cookies' }));
    fireEvent.click(screen.getByRole('button', { name: 'Customize' }));
    expect(getConsent().decided).toBe(true);
  });

  it('saves a custom mix of cookie categories', () => {
    render(<ConsentBanner />);

    fireEvent.click(screen.getByRole('button', { name: 'Learn more about cookies' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /analytics cookies/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /advertising cookies/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /marketing cookies/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Customize' }));

    expect(getConsent()).toMatchObject({
      analytics: false,
      ads: true,
      marketing: true,
      decided: true,
    });
  });
});
