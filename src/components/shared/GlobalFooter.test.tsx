import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { area, instagramUrl, organizationName, privacySentence } from '../../config/publicCopy';
import { GlobalFooter } from './GlobalFooter';

describe('global footer', () => {
  it('links the primary pages and opens contact and location details', async () => {
    render(
      <MemoryRouter>
        <GlobalFooter />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Schedule & Contribution' })).toHaveAttribute(
      'href',
      '/schedule'
    );
    expect(screen.getByRole('link', { name: 'Teach With Us' })).toHaveAttribute('href', '/teach');
    expect(screen.getByRole('link', { name: 'Book a Tour' })).toHaveAttribute('href', '/tour');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    expect(
      screen.getByRole('link', {
        name: `${organizationName} on Instagram (opens in a new tab)`,
      })
    ).toHaveAttribute('href', instagramUrl);
    expect(
      screen.getByRole('img', { name: 'Montessori Skye View Cooperative' })
    ).toHaveAttribute('src', '/flyer-banner.webp');

    fireEvent.click(screen.getByRole('button', { name: 'Contact Us' }));
    const contact = screen.getByRole('dialog', { name: 'Contact Us' });
    expect(contact).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /Call/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Contact Us' })).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Location Info' }));
    const location = screen.getByRole('dialog', { name: 'Location Info' });
    expect(location).toHaveTextContent(area);
    expect(location).toHaveTextContent(privacySentence);
    fireEvent.click(within(location).getByRole('button', { name: 'Contact Us' }));
    expect(screen.getByRole('dialog', { name: 'Contact Us' })).toBeInTheDocument();
  });
});
