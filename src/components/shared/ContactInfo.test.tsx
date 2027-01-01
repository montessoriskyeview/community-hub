import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ContactInfo } from './ContactInfo';
import { EMAIL, PHONE_FORMATTED, createEmailLink, createPhoneLink } from './contactUtils';
import { clearMockAnalytics, getMockAnalytics } from '../../utils/analytics';

describe('contact info', () => {
  beforeEach(() => {
    clearMockAnalytics();
  });

  it('shows the contact links and underlines them on hover', () => {
    render(
      <MemoryRouter>
        <ContactInfo />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Family Business Partners' })).toHaveAttribute(
      'href',
      '/family-business-partners'
    );
    expect(screen.getByRole('note')).toBeInTheDocument();

    const phone = screen.getByRole('link', { name: `Call us at ${PHONE_FORMATTED}` });
    expect(phone).toHaveAttribute('href', createPhoneLink());
    fireEvent.mouseEnter(phone);
    expect(phone.style.textDecoration).toBe('underline');
    fireEvent.mouseLeave(phone);
    expect(phone.style.textDecoration).toBe('none');

    const email = screen.getByRole('link', { name: `Email us at ${EMAIL}` });
    expect(email).toHaveAttribute('href', createEmailLink());
    fireEvent.mouseEnter(email);
    expect(email.style.textDecoration).toBe('underline');
    fireEvent.mouseLeave(email);
    expect(email.style.textDecoration).toBe('none');
  });

  it('tracks phone and email clicks without sending the number or address', () => {
    render(
      <MemoryRouter>
        <ContactInfo />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('link', { name: `Call us at ${PHONE_FORMATTED}` }));
    fireEvent.click(screen.getByRole('link', { name: `Email us at ${EMAIL}` }));

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toEqual([
      { event: 'contact_click', method: 'phone', cta_location: 'contact' },
      {
        event: 'conversion',
        send_to: 'AW-16665018583/mY27CN7niPQaENeBwIo-',
      },
      { event: 'contact_click', method: 'email', cta_location: 'contact' },
      {
        event: 'conversion',
        send_to: 'AW-16665018583/Z8tpCOHniPQaENeBwIo-',
        value: 1.0,
        currency: 'USD',
      },
    ]);
    expect(JSON.stringify(events)).not.toContain('@');
    expect(JSON.stringify(events)).not.toContain('760');
  });
});
