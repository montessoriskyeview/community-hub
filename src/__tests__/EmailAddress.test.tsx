import { render, screen } from '@testing-library/react';

import EmailAddress from '../components/shared/EmailAddress';
import { createEmailLink } from '../components/shared/contactUtils';
import { email } from '../config/publicCopy';

describe('EmailAddress', () => {
  test('links the public address so it opens the email app', () => {
    render(<EmailAddress />);

    expect(screen.getByRole('link', { name: email })).toHaveAttribute(
      'href',
      createEmailLink()
    );
  });

  test('links any other address with mailto', () => {
    render(<EmailAddress address="ada@example.com" />);

    expect(screen.getByRole('link', { name: 'ada@example.com' })).toHaveAttribute(
      'href',
      'mailto:ada@example.com'
    );
  });
});
