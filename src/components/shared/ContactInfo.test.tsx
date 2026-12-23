import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ContactInfo } from './ContactInfo';
import { EMAIL, PHONE_FORMATTED, createEmailLink, createPhoneLink } from './contactUtils';

describe('contact info', () => {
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
});
