/**
 * Single public source for banner, schedule, contribution, and tax status.
 * Import these constants instead of hard-coding a second copy.
 * Street address, coordinates, and a public calendar are intentionally absent.
 */

export const organizationName = 'Montessori Skye View';

export const phone = '(760) 534-0671';

export const email = 'nwlvmontessori@gmail.com';

export const area =
  'Private campus in Skye Canyon, Northwest Las Vegas (89149).';

export const privacySentence =
  "For our children's privacy and safety, we share our exact campus address with families when we schedule a tour. Reach out to Hannah and she'll take care of you.";

export const taxSentence =
  'Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.';

export const statusBanner =
  'Now welcoming families - openings at every age band, preschool-aged through 8th grade, and families can join midyear. Book a tour to see the campus and meet Hannah.';

/** No youngest numeric age. Do not render "ages 3–12" or similar. */
export const ageDescription = 'preschool-aged through 8th grade';

export const kindergartenIsOwnProgram = 'Kindergarten is its own program.';

export const middleSchoolThroughEighth =
  'Middle school runs through 8th grade.';

export const ageBands = [
  'Preschool',
  'Kindergarten',
  'Lower Elementary',
  'Upper Elementary',
  'Middle School',
] as const;

export const partTimeSchedule = {
  id: 'part-time',
  name: 'Part-time',
  schedule: 'Mon–Thu, 9:00–1:00',
  donation: '$750 per child/month',
  bestFor: 'Core learning and family afternoons',
} as const;

export const fullTimeSchedule = {
  id: 'full-time',
  name: 'Full-time',
  schedule: 'Mon–Fri, 8:00–4:00',
  donation: '$1,100 per child/month',
  bestFor: 'Extended day / working families',
} as const;

export const flexibleSchedule = {
  id: 'flexible',
  name: 'Drop-in',
  schedule: 'When full-time or part-time is not the fit',
  donation: 'Hourly suggested donation',
  bestFor: 'Occasional visits, arranged with Hannah',
} as const;

export const scheduleRows = [
  partTimeSchedule,
  fullTimeSchedule,
  flexibleSchedule,
] as const;

export const contributionHoursPerSemester = 20;

export const contributionSentence =
  'Every family contributes in approved ways, either with time, resources (snacks, supplies, etc.), or a financial contribution.';

export const workedExamples = [
  { label: 'one part-time child', amount: '$750' },
  { label: 'one full-time child', amount: '$1,100' },
  { label: 'two part-time', amount: '$1,500' },
  { label: 'two full-time', amount: '$2,200' },
  { label: 'one full-time and one part-time', amount: '$1,850' },
] as const;

export const workedExamplesSentence =
  'Worked examples, before any discount: one part-time child $750; one full-time child $1,100; two part-time $1,500; two full-time $2,200; one full-time and one part-time $1,850.';

export const hannahQuestionsLine =
  'Questions about membership, sibling/military discounts, lunch, or payment details? Hannah will walk through them with you.';

export const flexibleHoursLine =
  'Drop-in visits are for families who are not choosing a full-time or part-time schedule. The suggested donation is hourly. Hannah can share the current amount.';

export const flexibleHoursChartNote =
  'Need different hours? We have flexible options for parents who need other accommodations. Talk with Hannah and we will see what works for your family.';

export const flexibleHoursFaqAnswer =
  'Yes. Beyond part-time (Mon–Thu, 9:00–1:00), full-time (Mon–Fri, 8:00–4:00), and drop-in, we offer flexible hours for parents who need other accommodations. Talk with Hannah about what your family needs.';

export const vettingFaqAnswer =
  'Substitute teachers are mostly homeschool moms from our own community, coordinated by Hannah. Everyone starts with a screening chat with Hannah and teaches their first few classes supervised. A background check is required unless the volunteer has homeschooled her own children, in which case screening plus supervised classes is our vetting path. Questions? Ask Hannah on your tour — she will walk you through it.';

export const director = {
  name: 'Hannah Olsen',
  role: 'Director',
  description: 'mother of four',
} as const;

export const publicCopy = {
  organizationName,
  phone,
  email,
  area,
  privacySentence,
  taxSentence,
  statusBanner,
  ageDescription,
  kindergartenIsOwnProgram,
  middleSchoolThroughEighth,
  ageBands,
  partTimeSchedule,
  fullTimeSchedule,
  flexibleSchedule,
  scheduleRows,
  contributionHoursPerSemester,
  contributionSentence,
  workedExamples,
  workedExamplesSentence,
  hannahQuestionsLine,
  flexibleHoursLine,
  flexibleHoursChartNote,
  flexibleHoursFaqAnswer,
  vettingFaqAnswer,
  director,
} as const;
