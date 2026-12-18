import React, { StrictMode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';

import AnalyticsRouteTracker from '../../components/shared/AnalyticsRouteTracker';
import { useQueryParams } from '../../hooks/useQueryParams';
import { clearMockAnalytics, getMockAnalytics } from '../../utils/analytics';

const QueryRedirect: React.FC = () => {
  useQueryParams();
  return <AnalyticsRouteTracker />;
};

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
    delete (window as any).__msvGoogleTagReady;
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

  it('rewrites a queued ?p= landing view instead of sending a second hit', () => {
    const landing = {
      page_title: 'Static title',
      page_location: 'https://montessoriskyeview.com/?p=contact&utm_source=newsletter',
      page_path: '/?p=contact&utm_source=newsletter',
    };
    (window as any).__msvLandingPageView = landing;
    (window as any).__msvLandingPageViewQueued = true;

    render(
      <MemoryRouter initialEntries={['/?p=contact&utm_source=newsletter']}>
        <QueryRedirect />
      </MemoryRouter>
    );

    expect(getMockAnalytics()?.getEvents()).toHaveLength(0);
    expect(landing.page_path).toBe('/contact?utm_source=newsletter');
    expect(landing.page_location).toContain('/contact?utm_source=newsletter');
    expect(landing.page_location).not.toContain('p=contact');
  });

  it('sends the replaced route as the only landing view when nothing was queued', () => {
    render(
      <MemoryRouter initialEntries={['/?p=contact']}>
        <QueryRedirect />
      </MemoryRouter>
    );

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toHaveLength(1);
    expect(events[0].page_path).toBe('/contact');
    expect(String(events[0].page_location)).not.toContain('p=');
  });

  it('skips a second effect run for the same route', () => {
    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/']}>
          <AnalyticsRouteTracker />
        </MemoryRouter>
      </StrictMode>
    );

    expect(getMockAnalytics()?.getEvents()).toHaveLength(1);
  });

  it('waits when a landing view is queued but not yet on the window', () => {
    (window as any).__msvLandingPageViewQueued = true;

    render(
      <MemoryRouter initialEntries={['/']}>
        <AnalyticsRouteTracker />
      </MemoryRouter>
    );

    expect(getMockAnalytics()?.getEvents() ?? []).toHaveLength(0);
  });

  it('tracks the replaced route once the queued hit can no longer be patched', () => {
    (window as any).__msvLandingPageView = {
      page_title: 'Static title',
      page_location: 'https://montessoriskyeview.com/?p=contact',
      page_path: '/?p=contact',
    };
    (window as any).__msvGoogleTagReady = true;

    render(
      <MemoryRouter initialEntries={['/?p=contact']}>
        <AnalyticsRouteTracker />
        <Jump to="/contact" />
      </MemoryRouter>
    );

    document.title = 'Contact';
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));

    const events = getMockAnalytics()?.getEvents() || [];
    expect(events).toHaveLength(1);
    expect(events[0].page_path).toBe('/contact');
  });

  it('keeps a queued hit when the next route no longer matches it', () => {
    (window as any).__msvLandingPageView = {
      page_title: 'Static title',
      page_location: 'https://montessoriskyeview.com/?p=contact',
      page_path: '/old',
    };
    (window as any).__msvGoogleTagReady = true;

    render(
      <MemoryRouter initialEntries={['/?p=contact']}>
        <AnalyticsRouteTracker />
        <Jump to="/contact" />
      </MemoryRouter>
    );

    (window as any).__msvGoogleTagReady = false;
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));

    expect(getMockAnalytics()?.getEvents() ?? []).toHaveLength(0);
    expect((window as any).__msvLandingPageView.page_path).toBe('/old');
  });
});
