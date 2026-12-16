/** Desired route. Wave 3 mounts this and redirects the legacy path. */
export const TOUR_ROUTE = '/tour';

/** Legacy path. Wave 3 redirects this to TOUR_ROUTE. */
export const TOUR_LEGACY_ROUTE = '/book-a-tour';

export const TOUR_ENDPOINT = '/.netlify/functions/tour';

export const TOUR_CONFIRMATION_SENTENCE =
  'We will reach out within 2 business days to schedule your tour.';

export const TOUR_CONSENT =
  "We'll only use this to contact you about your tour.";

export const TOUR_PAPERWORK =
  'No paperwork before a tour. The enrollment form is a separate step.';

export const TOUR_SMTP_FAILURE_LEAD =
  'We could not send your tour request by email.';
