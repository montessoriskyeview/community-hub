import { donationPolicy } from './donationPolicy';
import * as publicCopyModule from './publicCopy';
import {
  ageBands,
  ageDescription,
  contributionSentence,
  director,
  flexibleSchedule,
  fullTimeSchedule,
  partTimeSchedule,
  publicCopy,
  scheduleRows,
  statusBanner,
  taxSentence,
  workedExamples,
} from './publicCopy';

const removedFromPublicExport = [
  '$400',
  '$850',
  '$587.50',
  '/hour',
  'in lieu',
  'Venmo',
  '@MSVABC',
  'venmo.com',
  'August 31',
  'ages 3',
  '3-11',
  '3–12',
  '3-5',
  '3–5',
  'Pre-K',
  '11:30',
];

describe('publicCopy', () => {
  const publicExport = JSON.stringify(publicCopyModule);

  it('locks the status banner', () => {
    expect(statusBanner).toBe(
      'Now welcoming families — openings at all ages, preschool-aged through 8th grade. Families can join midyear. Book a tour to see the campus and meet Hannah.'
    );
    expect(publicCopy.statusBanner).toBe(statusBanner);
  });

  it('locks the three schedule donations', () => {
    expect(scheduleRows).toHaveLength(3);
    expect(partTimeSchedule.donation).toBe('$750 per child/month');
    expect(partTimeSchedule.schedule).toBe('Mon–Thu, 9:00–1:00');
    expect(fullTimeSchedule.donation).toBe('$1,100 per child/month');
    expect(fullTimeSchedule.schedule).toBe('Mon–Fri, 8:00–4:00');
    expect(flexibleSchedule.name).toBe('Drop-in');
    expect(flexibleSchedule.donation).toBe('Hourly suggested donation');
    expect(flexibleSchedule.schedule).toBe(
      'When full-time or part-time is not the fit'
    );
    expect(flexibleSchedule.donation).not.toMatch(/\$/);
  });

  it('keeps the contribution sentence free of an hourly amount', () => {
    expect(contributionSentence).toBe(
      'Every family contributes in approved ways, either with time, resources (snacks, supplies, etc.), or a financial contribution.'
    );
    expect(contributionSentence).not.toMatch(/\$|hour|buyout/i);
    expect(publicCopy.contributionHoursPerSemester).toBe(20);
    expect(publicCopy).not.toHaveProperty('contributionInLieuDollarsPerHour');
    expect(publicCopy).not.toHaveProperty(
      'contributionBuyoutDollarsPerFamilyPerSemester'
    );
  });

  it('locks the pending tax sentence', () => {
    expect(taxSentence).toBe(
      'Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.'
    );
    expect(publicCopy.taxSentence).toBe(taxSentence);
  });

  it('describes who is served without a youngest numeric age', () => {
    expect(ageDescription).toBe('preschool-aged through 8th grade');
    expect(ageBands).toEqual([
      'Preschool',
      'Kindergarten',
      'Lower Elementary',
      'Upper Elementary',
      'Middle School',
    ]);
    expect(publicCopy.kindergartenIsOwnProgram).toBe(
      'Kindergarten is its own program.'
    );
    expect(publicCopy.middleSchoolThroughEighth).toBe(
      'Middle school runs through 8th grade.'
    );
  });

  it('keeps worked examples at the pre-discount amounts', () => {
    expect(workedExamples.map(example => example.amount)).toEqual([
      '$750',
      '$1,100',
      '$1,500',
      '$2,200',
      '$1,850',
    ]);
    expect(publicCopy.workedExamplesSentence).toContain('before any discount');
  });

  it('names Hannah as director and mother of four, without extra credentials', () => {
    expect(director).toEqual({
      name: 'Hannah Olsen',
      role: 'Director',
      description: 'mother of four',
    });
  });

  it('does not put removed amounts or Venmo on the public export', () => {
    removedFromPublicExport.forEach(forbidden => {
      expect(publicExport).not.toContain(forbidden);
    });
    expect(publicExport).not.toMatch(/\$25(?!\d)/);
    expect(publicExport).not.toMatch(/\$5(?!00)/);
    expect(publicExport).not.toMatch(/\$3(?!\d)/);
  });
});

describe('donationPolicy public surface', () => {
  const policyExport = JSON.stringify(donationPolicy);

  it('points legal status, banner, and schedule amounts at publicCopy', () => {
    expect(donationPolicy.legalStatus).toBe(taxSentence);
    expect(donationPolicy.taxSentence).toBe(taxSentence);
    expect(donationPolicy.statusBanner).toBe(statusBanner);
    expect(donationPolicy.familyParticipation.sentence).toBe(
      contributionSentence
    );
    expect(donationPolicy.familyParticipation.hoursPerSemester).toBe(20);
    expect(donationPolicy.familyParticipation).not.toHaveProperty(
      'inLieuDonationPerHour'
    );
    expect(donationPolicy.familyParticipation).not.toHaveProperty(
      'buyoutPerFamilyPerSemester'
    );
    expect(donationPolicy.programs.partTime.monthlySuggestedDonation).toBe(
      partTimeSchedule.donation
    );
    expect(donationPolicy.programs.fullTime.monthlySuggestedDonation).toBe(
      fullTimeSchedule.donation
    );
    expect(donationPolicy.programs.flexible.monthlySuggestedDonation).toBe(
      flexibleSchedule.donation
    );
  });

  it('does not export removed amounts, Venmo, farm prices, or giveaway ID rules', () => {
    expect(donationPolicy).not.toHaveProperty('giving');
    expect(donationPolicy).not.toHaveProperty('enrollment');
    expect(donationPolicy).not.toHaveProperty('meals');
    expect(donationPolicy).not.toHaveProperty('giveaway');
    expect(donationPolicy.programs.partTime).not.toHaveProperty(
      'monthlySuggestedDonationYearRound'
    );
    expect(donationPolicy.programs.fullTime).not.toHaveProperty(
      'monthlySuggestedDonationYearRound'
    );
    expect(donationPolicy.programs.partTime).not.toHaveProperty(
      'annualSuggestedDonation'
    );
    expect(donationPolicy.programs.fullTime).not.toHaveProperty(
      'annualSuggestedDonation'
    );
    expect(donationPolicy.farmAnimalTime.dropIn).not.toHaveProperty(
      'suggestedDonationPerChild'
    );

    removedFromPublicExport.forEach(forbidden => {
      expect(policyExport).not.toContain(forbidden);
    });
    expect(policyExport).not.toContain('$8');
    expect(policyExport).not.toMatch(/\$25(?!\d)/);
    expect(policyExport).not.toMatch(/\$3(?!\d)/);
  });
});
