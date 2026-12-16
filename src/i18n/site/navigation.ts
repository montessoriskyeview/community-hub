export type NavigationItemKey =
  | 'programs'
  | 'schedule'
  | 'teach'
  | 'teachers'
  | 'faq'
  | 'tour'
  | 'registration'
  | 'nonDiscriminationPolicy'
  | 'privacy'
  | 'accessibility'
  | 'philosophy'
  | 'blog'
  | 'contact';

export interface NavigationItemContent {
  key: NavigationItemKey;
  text: string;
  path: string;
  isInCollapseMenu?: boolean;
}

export const BOOK_TOUR_ITEM: NavigationItemContent = {
  key: 'tour',
  text: 'Book a Tour',
  path: '/tour',
};

export const PRIMARY_NAVIGATION_ITEMS: NavigationItemContent[] = [
  {
    key: 'programs',
    text: 'Programs',
    path: '/#programs',
  },
  {
    key: 'schedule',
    text: 'Schedule & Contribution',
    path: '/schedule',
  },
  {
    key: 'teach',
    text: 'Teach With Us',
    path: '/teach',
  },
  {
    key: 'teachers',
    text: 'Meet Hannah',
    path: '/teachers',
  },
  {
    key: 'faq',
    text: 'FAQ',
    path: '/faq',
  },
];

export const FOOTER_SECONDARY_NAVIGATION_ITEMS: NavigationItemContent[] = [
  {
    key: 'registration',
    text: 'Registration',
    path: '/registration',
  },
  {
    key: 'nonDiscriminationPolicy',
    text: 'Non-Discrimination Policy',
    path: '/non-discrimination-policy',
  },
  {
    key: 'privacy',
    text: 'Privacy',
    path: '/privacy',
  },
  {
    key: 'accessibility',
    text: 'Accessibility',
    path: '/accessibility',
  },
  {
    key: 'philosophy',
    text: 'Philosophy',
    path: '/philosophy',
  },
  {
    key: 'blog',
    text: 'Blog',
    path: '/blog',
  },
  {
    key: 'contact',
    text: 'Contact',
    path: '/contact',
  },
];

export const NAVIGATION_ITEMS: NavigationItemContent[] = [
  ...PRIMARY_NAVIGATION_ITEMS,
  BOOK_TOUR_ITEM,
  ...FOOTER_SECONDARY_NAVIGATION_ITEMS.map(item => ({
    ...item,
    isInCollapseMenu: true,
  })),
];
