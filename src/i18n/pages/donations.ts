import { donationPolicy } from '../../config/donationPolicy';

const { giving } = donationPolicy;

export const donationsPageContent = {
  heroTitle: 'Donate',
  heroSubtitle: 'Support the Montessori Skye View Community Hub',
  intro:
    'Gifts help keep the hub open for families, including the parent cooperative, Farm Animal Time, and the community giveaway.',
  ctaLabel: `Donate on ${giving.service}`,
  ctaAriaLabel: `Donate on ${giving.service} to ${giving.handle} (opens in a new tab)`,
  handleIntro: `Send your donation to ${giving.handle} on ${giving.service}.`,
  programNote:
    'Suggested donations for coop programs are listed with each program.',
  programLinkLabel: 'View coop programs',
  programPath: '/schedule',
  footnote: donationPolicy.legalStatus,
};
