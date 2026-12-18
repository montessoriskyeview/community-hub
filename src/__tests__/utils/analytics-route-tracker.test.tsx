import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';

import AnalyticsRouteTracker from '../../components/shared/AnalyticsRouteTracker';
import { clearMockAnalytics, getMockAnalytics } from '../../utils/analytics';

const Jump: React.FC<{ to: string }> = ({ to }) => {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(to)}>
      Go
    </button>
  );
};

describe('AnalyticsRouteTracker', () => {
  beforeEach(() => {
    clearMockAnalytics();
    document.title = 'Home title';
    delete (window as any).__msvLandingPageView;
    delete (window as any).__msvLandingPageViewQueued;
    (window.sessionStorage.getItem as jest.Mock).mockReset();
    (window.sessionStorage.getItem as jest.Mock).mockReturnValue(null);
  });

  it('tracks the first view when the HTML bootstrap has not queued one', () => {
    render(
      <MemoryRouter initialEntries={['/?utm_source=newsletter']}>
        <AnalyticsRouteTracker />
      </MemoryRouter>
    );

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      event: 'page_view',
      page_title: 'Home title',
      page_path: '/?utm_source=newsletter',
    });
    expect(events[0].page_location).toContain('/?utm_source=newsletter');
  });

  it('keeps the queued landing URL and tracks the next route once', () => {
    const landing = {
      page_title: 'Static title',
      page_location: 'https://montessoriskyeview.com/?utm_source=newsletter',
      page_path: '/?utm_source=newsletter',
    };
    (window as any).__msvLandingPageView = landing;
    (window as any).__msvLandingPageViewQueued = true;

    render(
      <MemoryRouter initialEntries={['/?utm_source=newsletter']}>
        <AnalyticsRouteTracker />
        <Jump to="/contact?utm_source=newsletter" />
      </MemoryRouter>
    );

    expect(getMockAnalytics()?.getEvents()).toHaveLength(0);
    expect(landing.page_title).toBe('Home title');
    expect(landing.page_location).toContain('utm_source=newsletter');

    document.title = 'Contact';
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      event: 'page_view',
      page_title: 'Contact',
      page_path: '/contact?utm_source=newsletter',
    });
  });

  it('keeps the landing AI source on the next route without the prompt', () => {
    (window as any).__msvLandingPageView = {
      page_title: 'Static title',
      page_location: 'https://montessoriskyeview.com/',
      page_path: '/',
    };
    (window as any).__msvLandingPageViewQueued = true;
    (window.sessionStorage.getItem as jest.Mock).mockImplementation((key: string) =>
      key === 'msv_acquisition'
        ? JSON.stringify({
            ai_source: 'chatgpt',
            referrer_host: 'chatgpt.com',
            utm_source: 'chatgpt',
          })
        : null
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <AnalyticsRouteTracker />
        <Jump to="/contact" />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Go' }));

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      event: 'page_view',
      page_path: '/contact',
      ai_source: 'chatgpt',
      referrer_host: 'chatgpt.com',
      utm_source: 'chatgpt',
    });
    expect(events[0]).not.toHaveProperty('page_referrer');
    expect(JSON.stringify(events[0])).not.toContain('q=');
  });
});
