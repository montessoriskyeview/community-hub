const publicUrl = process.env.PUBLIC_URL || '';

/**
 * Below 768px the photo slot is `100vw - 118px` (257px on a 375px screen).
 * DeviceAtlas, May 2026 (3.2M iPhone viewports) — five most common iPhone
 * widths between 375 and 550 CSS px:
 *   390×844 18.9% DPR 3 → 825w (also covers 393×852, 11.9%)
 *   414×896 16.3% DPR 2 → 592w (iPhone 11 / XR; DPR 3 uses 888w)
 *   393×852 11.9% DPR 3 → 825w
 *   375×812  9.3% and 375×667 5.8% → 294w. The slot is 257px, so the
 *     existing 294w file covers it. A 2x/3x screen would otherwise step up
 *     to the next larger file, so sizes caps a 375px viewport at 294/3.
 *   430×932  8.4% DPR 3 → 936w
 */
const homeHeroImageWidths = [294, 588, 592, 825, 882, 888, 936, 1176, 1536, 2048] as const;

/** Fallback src. Also the href on the index.html preload. 294w covers the 375px slot. */
export const homeHeroImageSrc = `${publicUrl}/images/home/IMG_6887-294.webp`;

export const homeHeroImageSrcSet = homeHeroImageWidths
  .map(width => `${publicUrl}/images/home/IMG_6887-${width}.webp ${width}w`)
  .join(', ');

/**
 * Slot width of the homepage photo. Must match imagesizes on the preload
 * in public/index.html, or the browser downloads the photo twice.
 */
export const homeHeroImageSizes =
  '(max-width: 375px) calc(294px / 3), (max-width: 768px) calc(100vw - 118px), (max-width: 799px) calc(100vw - 230px), 570px';

/** Same srcset, with the CRA %PUBLIC_URL% token still in place. */
export const homeHeroImagePreloadSrcSet = homeHeroImageWidths
  .map(width => `%PUBLIC_URL%/images/home/IMG_6887-${width}.webp ${width}w`)
  .join(', ');

export const homeHeroImagePreloadHref = '%PUBLIC_URL%/images/home/IMG_6887-294.webp';
