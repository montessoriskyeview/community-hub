/**
 * Single public source for banner, schedule, contribution, and tax status.
 * Import these constants instead of hard-coding a second copy.
 * Street address, coordinates, and a public calendar are intentionally absent.
 */

export const organizationName = 'Montessori Skye View Cooperative';

export const phone = '(760) 534-0671';

export const email = 'nwlvmontessori@gmail.com';

/** Canonical Instagram profile. Keep the share-query string off this URL. */
export const instagramUrl = 'https://www.instagram.com/montessoriskyeview';

export const area =
  'Private campus in Skye Canyon, Northwest Las Vegas (89149).';

export const privacySentence =
  "For privacy, we'll share the exact campus address when we schedule your tour.";

export const taxSentence =
  'Montessori Skye View Cooperative is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.';

export const statusBanner =
  'Now welcoming families - openings from preschool-aged through 8th grade, and families can join midyear. Schedule a tour to see the campus.';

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
  schedule: 'Available upon request',
  donation: 'Hourly suggested donation',
  bestFor: 'Occasional visits, arranged with us',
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

export const questionsCloser =
  "Shoot us a message or give us a call and we're happy to walk you through.";

export const questionsLine =
  `Questions about membership, sibling/military discounts, lunch, or contribution details? ${questionsCloser}`;

export const flexibleHoursLine =
  'Drop-in visits are available upon request.';

export const flexibleHoursChartNote =
  "Schedules are flexible and we are glad to accommodate families when we can. If you have a circumstance or need outside of our established schedules let's chat and see what we can arrange!";

export const flexibleHoursFaqAnswer = flexibleHoursChartNote;

export const vettingFaqAnswer =
  'While we have a handful of regular parent volunteers in our classrooms, each class is taught by the same teacher each day. Each of our classrooms has a qualified teacher with teaching experience in CCSD or similar districts.';

export const whoIsThisForFaqAnswer =
  "Montessori Skye View Cooperative is for families looking for something different from the traditional public and charter school experience. It's for parents who want more involvement in their children's education, greater freedom and flexibility in how their children learn, and an environment that prioritizes childhood, individual needs, curiosity, and meaningful relationships. It's for families who value hands-on learning, social connection, time outdoors, and the opportunity to grow alongside other families. We currently accept families with students preschool aged up to 8th grade.";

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
  'A Place to Learn, Grow & Belong | Montessori Skye View Cooperative';

export const homeSeoDescription =
  'Montessori Skye View Cooperative is a community learning and social group where children come together each day to learn, explore, build friendships, and develop meaningful relationships.';

export const homeSeoKeywords = searchTargets.join(', ');

export const homeSeoImageAlt =
  'Montessori Skye View Cooperative campus in Skye Canyon';

export const homeHeroTitle = 'A Place to Learn, Grow & Belong.';

export const homeHeroParagraphs = [
  'Montessori Skye View Cooperative is a community learning and social group where children come together each day to learn, explore, build friendships, and develop meaningful relationships.',
  'We believe alternative schooling doesn’t have a one-size fits all approach. Whether your family is looking for additional academic support while homeschooling, opportunities for social connection, or drop-off opportunities, we’re here to help.',
  'With flexible schedules, attendance options, and opportunities for both parent participation and regular drop-off, families can find the support and structure that works best for their children and their season of life.',
  'Come learn with us. Find your community.',
] as const;

export const homeSearchParagraph = homeHeroParagraphs[0];

export const moreThanAcademicsTitle = 'More Than Academics. A Community.';

export const moreThanAcademicsParagraphs = [
  'Children thrive when they have opportunities to learn alongside others, form friendships, discover their interests, and feel a sense of belonging.',
  'At Montessori Skye View Cooperative, we bring children together in a welcoming, hands-on environment where learning extends beyond worksheets and lessons. From classroom activities and creative exploration to outdoor adventures, shared experiences, and everyday friendships, there’s room for every child to grow.',
] as const;

export const moreSupportTitle = 'Homeschooling, With a Little More Support';

export const moreSupportParagraphs = [
  'Every homeschooling family looks a little different. Some families need additional academic guidance and structured learning time, while others are looking for social opportunities, enrichment, or a little more flexibility in their week.',
  'We offer flexible scheduling and attendance options, including regular drop-off opportunities for families who need additional support throughout the week.',
  'Parents and family members are also welcome to remain on campus, volunteer, share their talents, assist with activities, or simply enjoy being part of the learning environment. Whether you’re looking for independent learning time for your child or a more hands-on community experience, there’s a place for your family here.',
] as const;

export const familyCommunityTitle = 'The Role of Family & Community';

export const familyCommunityParagraphs = [
  'We believe parents are an essential part of a child’s learning journey. Our cooperative was built around the idea that families can accomplish more when they support one another.',
  'Parents bring unique talents, experiences, interests, and strengths to our community. Through volunteering, sharing specialized skills, participating in activities, or simply spending time alongside their children, families help create a richer learning environment for everyone.',
  'There is no one-size-fits-all way to participate. We welcome families to contribute in ways that work for their schedules, interests, and abilities.',
  'You don’t have to do it all alone.',
] as const;

export const everyLearnerTitle = 'A Place for Every Kind of Learner';

export const everyLearnerLead =
  'We value childhood, curiosity, independence, creativity, and meaningful connections.';

export const everyLearnerOfferings = [
  'Individualized academic support and learning opportunities',
  'Mixed-age friendships and collaboration',
  'Hands-on, Montessori-inspired experiences',
  'Outdoor exploration and nature-based learning',
  'Creative activities, enrichment, and specialty lessons',
  'Opportunities for social development and meaningful friendships',
  'Flexible attendance, scheduling, and drop-off options',
  'Opportunities for parents to volunteer, participate, and remain on-site',
] as const;

export const joinCommunityTitle = 'Come Be Part of Our Community';

export const joinCommunityParagraphs = [
  'Whether you’re just beginning your homeschool journey or looking for a community to grow with, we’d love to meet your family.',
  'Let’s make homeschooling a little less lonely and a lot more connected.',
] as const;

export const teachInviteTitle =
  'We’re currently welcoming families interested in sharing their talents and teaching alongside their children!';

export const teachInviteParagraph =
  'Whether your passion is art, science, math, reading, or a specialized skill or interest, we’d love to explore opportunities to bring your knowledge and talents into our classrooms.';

export const teachApplyLabel = 'Apply to teach in our classrooms';

export const organizationSeoDescription = `${homeSeoDescription} ${area} ${privacySentence}`;

export const publicCopy = {
  organizationName,
  phone,
  email,
  instagramUrl,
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
  questionsCloser,
  questionsLine,
  flexibleHoursLine,
  flexibleHoursChartNote,
  flexibleHoursFaqAnswer,
  vettingFaqAnswer,
  whoIsThisForFaqAnswer,
  director,
  searchTargets,
  homeSeoTitle,
  homeSeoDescription,
  homeSeoKeywords,
  homeSeoImageAlt,
  homeHeroTitle,
  homeHeroParagraphs,
  homeSearchParagraph,
  moreThanAcademicsTitle,
  moreThanAcademicsParagraphs,
  moreSupportTitle,
  moreSupportParagraphs,
  familyCommunityTitle,
  familyCommunityParagraphs,
  everyLearnerTitle,
  everyLearnerLead,
  everyLearnerOfferings,
  joinCommunityTitle,
  joinCommunityParagraphs,
  teachInviteTitle,
  teachInviteParagraph,
  teachApplyLabel,
  organizationSeoDescription,
} as const;
