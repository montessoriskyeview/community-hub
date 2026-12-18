import fs from 'fs';
import path from 'path';
import { MemoryRouter } from 'react-router-dom';
import { screen } from '@testing-library/react';

import { render } from '../utils/testUtils';
import { Home } from './Home';
import {
  homeHeroImagePreloadHref,
  homeHeroImagePreloadSrcSet,
  homeHeroImageSizes,
  homeHeroImageSrc,
  homeHeroImageSrcSet,
} from './homeHeroImage';

const renderHome = () => render(<MemoryRouter><Home /></MemoryRouter>);

describe('homepage LCP image', () => {
  test('renders the photo with high priority and no lazy loading', () => {
    renderHome();

    const photo = screen.getByRole('img', {
      name: 'Children gathered on the lawn with a guide in front of the Skye Canyon campus',
    });

    expect(photo).toHaveAttribute('src', homeHeroImageSrc);
    expect(photo).toHaveAttribute('srcset', homeHeroImageSrcSet);
    expect(photo).toHaveAttribute('sizes', homeHeroImageSizes);
    expect(photo).toHaveAttribute('fetchpriority', 'high');
    expect(photo).toHaveAttribute('loading', 'eager');
  });

  test('preloads the same photo from the initial HTML', () => {
    const html = fs.readFileSync(
      path.join(process.cwd(), 'public', 'index.html'),
      'utf8'
    );
    const preload = html.match(/<link\b[^>]*\brel="preload"[^>]*\bas="image"[^>]*>/);

    expect(preload).not.toBeNull();
    const tag = preload?.[0] ?? '';
    expect(tag).toContain('fetchpriority="high"');
    expect(tag).toContain('type="image/webp"');
    expect(tag).toContain(`href="${homeHeroImagePreloadHref}"`);
    expect(tag).toContain(`imagesrcset="${homeHeroImagePreloadSrcSet}"`);
    expect(tag).toContain(`imagesizes="${homeHeroImageSizes}"`);
    expect(html).not.toContain('rel="preload" href="%PUBLIC_URL%/og-image.webp"');
    expect(html).not.toContain('rel="preload" href="%PUBLIC_URL%/logo_192.webp"');
  });
});
