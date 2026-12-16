import { coopLinks } from '../components/shared/resourceUtils';
import {
  contributionBuyoutDollarsPerFamilyPerSemester,
  contributionHoursPerSemester,
  contributionInLieuDollarsPerHour,
  contributionSentence,
  flexibleSchedule,
  fullTimeSchedule,
  partTimeSchedule,
  statusBanner,
  taxSentence,
} from './publicCopy';

/**
 * Donation rules other modules already import.
 * Legal status, the status banner, and schedule amounts are the publicCopy
 * strings so pages do not keep a second copy.
 * Early membership, year-round rates, meals, Venmo, farm drop-in prices,
 * and giveaway ID rules are not exported.
 */
export const donationPolicy = {
  legalStatus: taxSentence,
  taxSentence,
  statusBanner,
  familyParticipation: {
    hoursPerSemester: contributionHoursPerSemester,
    inLieuDonationPerHour: contributionInLieuDollarsPerHour,
    buyoutPerFamilyPerSemester: contributionBuyoutDollarsPerFamilyPerSemester,
    sentence: contributionSentence,
  },
  programs: {
    partTime: {
      schedule: partTimeSchedule.schedule,
      monthlySuggestedDonation: partTimeSchedule.donation,
      bestFor: partTimeSchedule.bestFor,
    },
    fullTime: {
      schedule: fullTimeSchedule.schedule,
      monthlySuggestedDonation: fullTimeSchedule.donation,
      bestFor: fullTimeSchedule.bestFor,
    },
    flexible: {
      schedule: flexibleSchedule.schedule,
      monthlySuggestedDonation: flexibleSchedule.donation,
      bestFor: flexibleSchedule.bestFor,
    },
  },
  familyBusinessPartners: {
    communityRecognitionMember: {
      suggestedAnnualContribution: 'No contribution required',
    },
    communityPartner: {
      suggestedAnnualContribution: '$250–$500',
    },
    familyPartner: {
      suggestedAnnualContribution: '$1,000',
    },
    foundingPartner: {
      suggestedAnnualContribution: '$2,500',
    },
  },
  farmAnimalTime: {
    dropIn: {
      signupUrl: coopLinks.farmAnimalTime,
    },
  },
} as const;
