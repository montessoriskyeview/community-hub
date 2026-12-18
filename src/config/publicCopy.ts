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
  "For privacy, we'll share the exact campus address when we schedule your tour.";

export const taxSentence =
  'Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.';

export const statusBanner =
  'Now welcoming families - openings from preschool-aged through 8th grade, and families can join midyear. Book a tour to see the campus.';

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
  bestFor: 'Occasional visits, arranged ahead of time',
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

export const questionsLine =
  'Questions about membership, sibling/military discounts, lunch, or contribution details? We\'ll walk through them on a tour.';

export const flexibleHoursLine =
  'Drop-in visits are for families who are not choosing a full-time or part-time schedule. The suggested donation is hourly. We\'ll share the current amount on a tour.';

export const flexibleHoursChartNote =
  'Need different hours? We have flexible options for parents who need other accommodations. We\'ll walk through that on a tour and see what works for your family.';

export const flexibleHoursFaqAnswer =
  'Yes. Beyond part-time (Mon–Thu, 9:00–1:00), full-time (Mon–Fri, 8:00–4:00), and drop-in, we offer flexible hours for parents who need other accommodations. We\'ll walk through what your family needs on a tour.';

export const vettingFaqAnswer =
  'Substitute teachers are mostly homeschool moms from our own community, and Hannah screens every new volunteer. The first few classes are supervised. A background check is required unless the volunteer has homeschooled her own children, in which case screening plus supervised classes is our vetting path. Questions? We\'ll walk you through it on a tour.';

export const director = {
  name: 'Hannah Olsen',
  role: 'Director',
  description: 'mother of four',
} as const;

/** Searches families actually type. Titles and on-page copy should say these naturally. */
export const searchTargets = [
  'Montessori homeschool cooperative Las Vegas',
  'Montessori school Skye Canyon',
  'homeschool cooperative Northwest Las Vegas',
  'alternative education Las Vegas',
  'Montessori education Las Vegas',
  'private schools Las Vegas',
  'homeschool group Las Vegas',
  'homeschool group North Las Vegas',
] as const;

export const homeSeoTitle =
  'Montessori Homeschool Cooperative Las Vegas | Skye View';

export const homeSeoDescription =
  'Montessori homeschool cooperative in Skye Canyon, Northwest and North Las Vegas. Homeschool group, Montessori education, and an alternative to private schools.';

export const homeSeoKeywords = searchTargets.join(', ');

export const homeSeoImageAlt =
  'Montessori Skye View — homeschool cooperative in Las Vegas';

export const homeHeroTitle = 'Montessori homeschool cooperative in Las Vegas';

export const homeSearchParagraph =
  'Looking for a Montessori school in Skye Canyon? This is a homeschool cooperative in Northwest Las Vegas, and a homeschool group in Las Vegas. Families comparing private schools in Las Vegas are welcome.';

export const privateSchoolFaqAnswer =
  'We are a homeschool group in Las Vegas and a homeschool group in North Las Vegas. Families comparing private schools in Las Vegas come for Montessori education on a private campus in Skye Canyon. Children are homeschooled in Nevada.';

export const organizationSeoDescription = `${homeSeoDescription} ${area} ${privacySentence}`;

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
  questionsLine,
  flexibleHoursLine,
  flexibleHoursChartNote,
  flexibleHoursFaqAnswer,
  vettingFaqAnswer,
  director,
  searchTargets,
  homeSeoTitle,
  homeSeoDescription,
  homeSeoKeywords,
  homeSeoImageAlt,
  homeHeroTitle,
  homeSearchParagraph,
  privateSchoolFaqAnswer,
  organizationSeoDescription,
} as const;
