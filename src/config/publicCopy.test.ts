import { donationPolicy } from './donationPolicy';
import * as publicCopyModule from './publicCopy';
import {
  ageBands,
  ageDescription,
  contributionSentence,
  director,
  flexibleHoursChartNote,
  flexibleHoursFaqAnswer,
  flexibleHoursLine,
  flexibleSchedule,
  fullTimeSchedule,
  partTimeSchedule,
  publicCopy,
  scheduleRows,
  statusBanner,
  taxSentence,
  vettingFaqAnswer,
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
      'Now welcoming families - openings at every age band, preschool-aged through 8th grade, and families can join midyear. Book a tour to see the campus and meet Hannah.'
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

  it('locks flexible hours apart from drop-in', () => {
    expect(flexibleHoursLine).toBe(
      'Drop-in visits are for families who are not choosing a full-time or part-time schedule. The suggested donation is hourly. Hannah can share the current amount.'
    );
    expect(publicCopy.flexibleHoursLine).toBe(flexibleHoursLine);
    expect(flexibleHoursChartNote).toBe(
      'Need different hours? We have flexible options for parents who need other accommodations. Talk with Hannah and we will see what works for your family.'
    );
    expect(publicCopy.flexibleHoursChartNote).toBe(flexibleHoursChartNote);
    expect(flexibleHoursFaqAnswer).toBe(
      'Yes. Beyond part-time (Mon–Thu, 9:00–1:00), full-time (Mon–Fri, 8:00–4:00), and drop-in, we offer flexible hours for parents who need other accommodations. Talk with Hannah about what your family needs.'
    );
    expect(publicCopy.flexibleHoursFaqAnswer).toBe(flexibleHoursFaqAnswer);
    expect(director).toEqual({
      name: 'Hannah Olsen',
      role: 'Director',
      description: 'mother of four',
    });
    [flexibleHoursChartNote, flexibleHoursFaqAnswer].forEach(line => {
      expect(line).not.toMatch(/tuition|\bfees?\b|billing|pricing|refund|\$100/i);
    });
  });

  it('locks the vetting answer used on the FAQ', () => {
    expect(vettingFaqAnswer).toBe(
      'Substitute teachers are mostly homeschool moms from our own community, coordinated by Hannah. Everyone starts with a screening chat with Hannah and teaches their first few classes supervised. A background check is required unless the volunteer has homeschooled her own children, in which case screening plus supervised classes is our vetting path. Questions? Ask Hannah on your tour — she will walk you through it.'
    );
    expect(publicCopy.vettingFaqAnswer).toBe(vettingFaqAnswer);
    expect(vettingFaqAnswer).not.toMatch(/tuition|\bfees?\b|billing|pricing|refund|\$100/i);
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
