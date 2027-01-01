/** Public privacy route and the only copy for how family information is used. */
export const PRIVACY_ROUTE = '/privacy';

export const privacyPolicy = {
  title: 'Privacy',
  doNotSell: 'We do not sell any information.',
  use: 'We use information only to contact the person who sent it, and only about what they requested in that moment.',
  examples:
    'A tour request is used to reach you about that tour. A teaching note is used to reach you about teaching. A question is used to answer that question.',
  nothingElse: 'We do not use it for a different purpose, and we do not sell, rent, or trade it.',
  contactLead: 'To ask about information you already sent, call, text, or email us.',
  analytics:
    'The site uses Google Analytics to understand which pages families use and how they found the co-op, and advertising cookies stay off until accepted.',
  tourDraft:
    'If you leave the tour form before sending it, this browser keeps a draft on the device until the request is sent.',
} as const;

export const privacyFormNotice =
  'We do not sell any information. We use it only to contact you about what you request in that moment.';
