import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ContactInfo } from './ContactInfo';
import { EMAIL, PHONE_FORMATTED, createEmailLink, createPhoneLink } from './contactUtils';

describe('contact info', () => {
  it('shows the contact links and shifts them on hover', () => {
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
    expect(phone.style.backgroundColor).toBe('rgb(58, 163, 205)');
    expect(phone.style.transform).toBe('translateY(-2px) scale(1.02)');
    fireEvent.mouseLeave(phone);
    expect(phone.style.transform).toBe('translateY(0) scale(1)');

    const email = screen.getByRole('link', { name: `Email us at ${EMAIL}` });
    expect(email).toHaveAttribute('href', createEmailLink());
    fireEvent.mouseEnter(email);
    expect(email.style.backgroundColor).toBe('rgb(138, 92, 255)');
    expect(email.style.transform).toBe('translateY(-2px) scale(1.02)');
    fireEvent.mouseLeave(email);
    expect(email.style.transform).toBe('translateY(0) scale(1)');
  });
});
