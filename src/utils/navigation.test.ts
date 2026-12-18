import { createQueryUrl, getPageFromRoute, getRouteFromPage, PAGE_ROUTES } from './navigation';

describe('public page routes', () => {
  it('maps every named page to a path and back', () => {
    expect(getRouteFromPage('schedule')).toBe('/schedule');
    expect(getPageFromRoute('/schedule')).toBe('schedule');
    expect(getRouteFromPage('missing')).toBeNull();
    expect(getPageFromRoute('/missing')).toBeNull();
    expect(PAGE_ROUTES.home).toBe('/');
    expect(getPageFromRoute('/')).toBe('home');
  });

  it('builds a query URL with extra parameters', () => {
    expect(createQueryUrl('tour')).toBe('/?p=tour');
    expect(createQueryUrl('faq', { from: 'footer' })).toBe('/?p=faq&from=footer');
  });
});
