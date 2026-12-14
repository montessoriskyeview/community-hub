interface RouteSEOConfig {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
}

export const ROUTE_SEO_CONFIGS: Record<string, RouteSEOConfig> = {
  home: {
    title:
      'Montessori Skye View Community Hub | Homeschool Coop Las Vegas',
    description:
      'A Las Vegas homeschool cooperative where families come together to educate, support, and grow. Contribution is required. The hub also offers Farm Animal Time and a resident giveaway.',
    keywords:
      'community hub Las Vegas, Montessori parent cooperative, homeschool coop Las Vegas, Farm Animal Time, community giveaway Las Vegas, Skye View',
    url: '/',
  },
  location: {
    title: 'Location | Montessori Skye View Community Hub Las Vegas',
    description:
      'Learn how our Las Vegas community hub and parent cooperative coordinate learning locations and on-site community programs.',
    keywords:
      'community hub location Las Vegas, Skye Canyon cooperative, Montessori coop location, Las Vegas community programs',
    url: '/location',
  },
  donations: {
    title: 'Donate | Montessori Skye View Community Hub Las Vegas',
    description:
      'Donate to the Montessori Skye View Community Hub on Venmo at @MSVABC. 501(c)(3) status is in progress and soon to be finalized with the IRS.',
    keywords:
      'donate Montessori Skye View, community hub donation Las Vegas, Venmo MSVABC, nonprofit community support',
    url: '/donations',
  },
  schedule: {
    title: 'Coop Programs & Schedule | Montessori Skye View Community Hub',
    description:
      'Explore full-time and part-time Montessori coop program tracks for Pre-K through 5th grade homeschool families in Las Vegas.',
    keywords:
      'Montessori coop schedule, homeschool cooperative programs, Pre-K coop Las Vegas, flexible learning schedules',
    url: '/schedule',
  },
  registration: {
    title: 'Coop Membership & Registration | Montessori Skye View Community Hub',
    description:
      "Join our Montessori homeschool parent cooperative. Simple coop membership registration for Pre-K through 5th grade families.",
    keywords:
      'Montessori coop registration Las Vegas, parent cooperative membership, homeschool coop enrollment, Las Vegas Montessori coop',
    url: '/registration',
  },
  philosophy: {
    title: 'Our Cooperative Philosophy | Child-Centered Learning Approach',
    description:
      'Discover our Montessori cooperative philosophy combining traditional principles with outdoor learning and family participation.',
    keywords:
      'Montessori cooperative philosophy, child-centered learning, outdoor education philosophy, parent cooperative method',
    url: '/philosophy',
  },
  contact: {
    title: 'Contact Us | Montessori Skye View Community Hub Las Vegas',
    description:
      'Get in touch with our Las Vegas community hub. Ask about the homeschool coop, Farm Animal Time, or the community giveaway.',
    keywords:
      'contact community hub Las Vegas, Montessori coop contact, Farm Animal Time Las Vegas, giveaway pickup Las Vegas',
    url: '/contact',
  },
  faq: {
    title: 'Frequently Asked Questions | Montessori Skye View Community Hub',
    description:
      'Find answers about our community hub, Montessori parent cooperative, suggested donations, and how contribution is required.',
    keywords:
      'community hub FAQ, parent cooperative questions, Montessori coop FAQ, Las Vegas homeschool coop FAQ',
    url: '/faq',
  },
  accessibility: {
    title: 'Accessibility Statement | Montessori Skye View Community Hub',
    description:
      'Our commitment to accessibility and inclusive design. Learn about our efforts to make our website accessible to all users.',
    keywords:
      'accessibility, inclusive design, WCAG compliance, community hub accessibility, Las Vegas Montessori accessibility',
    url: '/accessibility',
  },
  nonDiscriminationPolicy: {
    title:
      'Notice of Nondiscriminatory Policy as to Students | Montessori Skye View Learning Center',
    description:
      'Read Montessori Skye View Learning Center notice of nondiscriminatory policy as to students, including race, color, national origin, and ethnic origin protections.',
    keywords:
      'nondiscrimination policy, IRS private school notice, Montessori equal opportunity admissions, race color national ethnic origin policy',
    url: '/non-discrimination-policy',
  },
  review: {
    title: 'Share Your Experience | Montessori Skye View Community Hub',
    description:
      'Share your experience with our community hub and parent cooperative. Your feedback helps other Las Vegas families.',
    keywords:
      'community hub reviews Las Vegas, Montessori Skye View feedback, parent cooperative testimonials',
    url: '/review',
  },
  parents: {
    title: 'Parent Resources | Montessori Skye View Community Hub',
    description:
      'Access important documents, forms, and resources for coop member families. Handbooks, agreements, and communication guidelines.',
    keywords:
      'parent resources, Montessori coop documents, membership forms, parent handbook, Las Vegas cooperative resources',
    url: '/parents',
  },
  staffResources: {
    title: 'Staff Resources | Montessori Skye View Community Hub',
    description:
      'Confidential staff resources and materials. Access to curriculum guidelines, assessment forms, and professional development materials.',
    keywords:
      'staff resources, Montessori staff materials, curriculum guidelines, assessment forms, professional development',
    url: '/staff-resources',
  },
  fullTimeLanding: {
    title:
      'Full-Time Coop Program | 8AM-4PM Daily | Montessori Skye View Community Hub',
    description:
      'Give your child the complete Montessori coop experience with our full-time program. Extended hours 8AM-4PM with enriched curriculum and outdoor learning.',
    keywords:
      'full-time Montessori coop Las Vegas, 8AM-4PM cooperative program, working parents Montessori coop',
    url: '/schedule/full-time',
  },
  partTimeLanding: {
    title:
      'Part-Time Coop Program | 9AM-1PM Daily | Montessori Skye View Community Hub',
    description:
      'Join our part-time Montessori coop program. Core learning hours 9AM-1PM with focused academics, outdoor activities, and family balance.',
    keywords:
      'part-time Montessori coop Las Vegas, 9AM-1PM cooperative program, flexible homeschool coop schedule',
    url: '/schedule/part-time',
  },
  farmAnimalTime: {
    title: 'Farm Animal Time | Drop-In Visits | Montessori Skye View Community Hub',
    description:
      'Drop-in Farm Animal Time for kids in Las Vegas. Suggested donation per child; supervising adults sign a responsibility document and are not charged.',
    keywords:
      'Farm Animal Time Las Vegas, farm animals kids drop-in, community hub animals, suggested donation per child',
    url: '/farm-animal-time',
  },
  giveaway: {
    title:
      'Community Giveaway & Donation Pickup | Montessori Skye View Community Hub',
    description:
      'Las Vegas residents can pick up donated goods on site. Present a DL or passport with a Las Vegas address. Household pickup and storage-fee shelf options available.',
    keywords:
      'community giveaway Las Vegas, donation pickup Las Vegas, storage-fee thrift, resident giveaway swap',
    url: '/giveaway',
  },
  teach: {
    title: 'Teach with the coop | Montessori Skye View Community Hub',
    description:
      'Sign up for preschool, elementary, kindergarten, or structured free time. Half-hour blocks from 9:00 to 4:00, with family contribution hours.',
    keywords:
      'teach Montessori coop Las Vegas, parent volunteer hours, kindergarten signup, structured free time',
    url: '/teach',
  },
  familyBusinessPartners: {
    title:
      'Montessori Family Business Partners | Skye View Community Hub',
    description:
      'Meet family-owned businesses and community partners acknowledged for supporting the Skye View Montessori cooperative in Las Vegas.',
    keywords:
      'Montessori family businesses Las Vegas, community partners, cooperative sponsors, Skye View supporters',
    url: '/family-business-partners',
  },
};
