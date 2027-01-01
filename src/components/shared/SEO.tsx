import React from 'react';
import { Helmet } from 'react-helmet-async';
import {
  homeSeoDescription,
  homeSeoImageAlt,
  homeSeoKeywords,
  homeSeoTitle,
} from '../../config/publicCopy';
import { patchQueuedLandingPage } from '../../utils/googleTag';

export const SITE_ORIGIN = 'https://montessoriskyeview.com';

/** Pixel size of public/og-image.webp. Other share images omit the size. */
const DEFAULT_IMAGE = {
  path: '/og-image.webp',
  width: '1412',
  height: '704',
  type: 'image/webp',
};

/** Drop a trailing slash so /schedule and /schedule/ share one route key. */
export const normalizePathname = (pathname: string): string => {
  if (!pathname || pathname === '/') {
    return '/';
  }
  const withSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return withSlash.replace(/\/+$/, '') || '/';
};

/** Join a route path to the public origin without a double slash. */
export const toCanonicalUrl = (url: string): string => {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const path = normalizePathname(url);
  return path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`;
};

const toAbsoluteUrl = (file: string): string =>
  file.startsWith('http') ? file : `${SITE_ORIGIN}/${file.replace(/^\//, '')}`;

/** Local and preview hosts stay out of the index. A build has no hostname. */
const defaultRobots = (): string => {
  const host = typeof window === 'undefined' ? '' : window.location.hostname;
  return ['localhost', '127.0.0.1', '0.0.0.0'].includes(host)
    ? 'noindex, nofollow'
    : 'index, follow';
};

interface ISEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  imageAlt?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  noindex?: boolean;
}

/** Head tags for one page. Mount one at a time. */
export const SEO: React.FC<ISEOProps> = ({
  title = homeSeoTitle,
  description = homeSeoDescription,
  keywords = homeSeoKeywords,
  image = DEFAULT_IMAGE.path,
  imageAlt = homeSeoImageAlt,
  url = '/',
  type = 'website',
  author = 'Montessori Skye View Cooperative',
  publishedTime,
  modifiedTime,
  section,
  tags = [],
  noindex = false,
}) => {
  const canonical = toCanonicalUrl(url);
  const imageUrl = toAbsoluteUrl(image);
  const isDefaultImage = image === DEFAULT_IMAGE.path;
  const isArticle = type === 'article';

  React.useEffect(() => {
    patchQueuedLandingPage({ page_title: title });
  }, [title]);

  // `defer={false}` writes the title during the commit. AnalyticsRouteTracker
  // reads document.title in an effect right after it.
  return (
    <Helmet defer={false}>
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      {keywords ? <meta name="keywords" content={keywords} /> : null}
      <meta name="author" content={author} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : defaultRobots()} />
      {/* A noindex page has no preferred URL to consolidate onto. */}
      {noindex ? null : <link rel="canonical" href={canonical} />}

      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:secure_url" content={imageUrl} />
      <meta property="og:image:alt" content={imageAlt} />
      {isDefaultImage ? <meta property="og:image:width" content={DEFAULT_IMAGE.width} /> : null}
      {isDefaultImage ? <meta property="og:image:height" content={DEFAULT_IMAGE.height} /> : null}
      {isDefaultImage ? <meta property="og:image:type" content={DEFAULT_IMAGE.type} /> : null}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {isArticle && publishedTime ? (
        <meta property="article:published_time" content={publishedTime} />
      ) : null}
      {isArticle && modifiedTime ? (
        <meta property="article:modified_time" content={modifiedTime} />
      ) : null}
      {isArticle && section ? <meta property="article:section" content={section} /> : null}
      {isArticle ? <meta property="article:author" content={author} /> : null}
      {isArticle
        ? tags.map(tag => <meta key={tag} property="article:tag" content={tag} />)
        : null}
    </Helmet>
  );
};
