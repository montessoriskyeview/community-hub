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
      'Montessori Skye View | Homeschool Co-op Las Vegas',
    description:
      'Montessori homeschool co-op in Skye Canyon. Preschool-aged through 8th grade. Private campus in Northwest Las Vegas (89149).',
    keywords:
      'homeschool co-op Las Vegas, Montessori parent cooperative, homeschool co-op Las Vegas, Farm Animal Time, community giveaway Las Vegas, Skye View',
    url: '/',
  },
  location: {
    title: 'Location | Montessori Skye View Las Vegas',
    description:
      'Private campus in Skye Canyon, Northwest Las Vegas (89149). For our children\'s privacy and safety, we share our exact campus address with families when we schedule a tour. Reach out to Hannah and she\'ll take care of you.',
    keywords:
      'homeschool co-op location Las Vegas, Skye Canyon cooperative, Montessori co-op location, Las Vegas community programs',
    url: '/location',
  },
  donations: {
    title: 'Family contribution | Montessori Skye View',
    description:
      'Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.',
    keywords:
      'Montessori Skye View family contribution, suggested donation, homeschool co-op Las Vegas',
    url: '/donations',
  },
  schedule: {
    title: 'Schedule & Contribution | Montessori Skye View',
    description:
      'Part-time, full-time, and drop-in visits for preschool-aged through 8th grade. Suggested donations and the family contribution.',
    keywords:
      'Montessori Skye View schedule, family contribution, homeschool co-op Las Vegas, preschool through 8th grade',
    url: '/schedule',
  },
  registration: {
    title: 'Co-op Membership & Registration | Montessori Skye View',
    description:
      'Registration for preschool-aged through 8th grade. Families can join midyear. Book a tour to see the campus and meet Hannah.',
    keywords:
      'Montessori co-op registration Las Vegas, parent cooperative membership, homeschool co-op enrollment, Las Vegas Montessori co-op',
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
  tour: {
    title: 'Book a Tour | Montessori Skye View',
    description:
      'Book a tour of the Montessori homeschool co-op in Skye Canyon. Preschool-aged through 8th grade. Families can join midyear.',
    keywords:
      'book a tour Montessori Skye View, homeschool co-op tour Las Vegas, Skye Canyon campus tour',
    url: '/tour',
  },
  contact: {
    title: 'Contact Us | Montessori Skye View Las Vegas',
    description:
      'Get in touch with our Las Vegas homeschool co-op. Ask about the homeschool co-op, Farm Animal Time, or the community giveaway.',
    keywords:
      'contact homeschool co-op Las Vegas, Montessori co-op contact, Farm Animal Time Las Vegas, giveaway pickup Las Vegas',
    url: '/contact',
  },
  faq: {
    title: 'Frequently Asked Questions | Montessori Skye View',
    description:
      'Find answers about our homeschool co-op, Montessori parent cooperative, suggested donations, and how contribution is required.',
    keywords:
      'homeschool co-op FAQ, parent cooperative questions, Montessori co-op FAQ, Las Vegas homeschool co-op FAQ',
    url: '/faq',
  },
  privacy: {
    title: 'Privacy | Montessori Skye View',
    description:
      'We do not sell any information. We use it only to contact you about what you request in that moment.',
    keywords:
      'Montessori Skye View privacy, homeschool co-op privacy, family information',
    url: '/privacy',
  },
  accessibility: {
    title: 'Accessibility Statement | Montessori Skye View',
    description:
      'Our commitment to accessibility and inclusive design. Learn about our efforts to make our website accessible to all users.',
    keywords:
      'accessibility, inclusive design, WCAG compliance, homeschool co-op accessibility, Las Vegas Montessori accessibility',
    url: '/accessibility',
  },
  nonDiscriminationPolicy: {
    title:
      'Notice of Nondiscriminatory Policy as to Students | Montessori Skye View Montessori Skye View',
    description:
      'Read Montessori Skye View Montessori Skye View notice of nondiscriminatory policy as to students, including race, color, national origin, and ethnic origin protections.',
    keywords:
      'nondiscrimination policy, IRS private school notice, Montessori equal opportunity admissions, race color national ethnic origin policy',
    url: '/non-discrimination-policy',
  },
  review: {
    title: 'Share Your Experience | Montessori Skye View',
    description:
      'Share your experience with our homeschool co-op and parent cooperative. Your feedback helps other Las Vegas families.',
    keywords:
      'homeschool co-op reviews Las Vegas, Montessori Skye View feedback, parent cooperative testimonials',
    url: '/review',
  },
  parents: {
    title: 'Parent Resources | Montessori Skye View',
    description:
      'Access important documents, forms, and resources for co-op member families. Handbooks, agreements, and communication guidelines.',
    keywords:
      'parent resources, Montessori co-op documents, membership forms, parent handbook, Las Vegas cooperative resources',
    url: '/parents',
  },
  staffResources: {
    title: 'Staff Resources | Montessori Skye View',
    description:
      'Confidential staff resources and materials. Access to curriculum guidelines, assessment forms, and professional development materials.',
    keywords:
      'staff resources, Montessori staff materials, curriculum guidelines, assessment forms, professional development',
    url: '/staff-resources',
  },
  fullTimeLanding: {
    title:
      'Full-Time Co-op Program | 8AM-4PM Daily | Montessori Skye View',
    description:
      'Give your child the complete Montessori co-op experience with our full-time program. Extended hours 8AM-4PM with enriched curriculum and outdoor learning.',
    keywords:
      'full-time Montessori co-op Las Vegas, 8AM-4PM cooperative program, working parents Montessori co-op',
    url: '/schedule/full-time',
  },
  partTimeLanding: {
    title:
      'Part-Time Co-op Program | 9AM-1PM Daily | Montessori Skye View',
    description:
      'Join our part-time Montessori co-op program. Core learning hours 9AM-1PM with focused academics, outdoor activities, and family balance.',
    keywords:
      'part-time Montessori co-op Las Vegas, 9AM-1PM cooperative program, flexible homeschool co-op schedule',
    url: '/schedule/part-time',
  },
  farmAnimalTime: {
    title: 'Farm Animal Time | Drop-In Visits | Montessori Skye View',
    description:
      'Drop-in Farm Animal Time for kids in Las Vegas. Suggested donation per child; supervising adults sign a responsibility document and are not charged.',
    keywords:
      'Farm Animal Time Las Vegas, farm animals kids drop-in, homeschool co-op animals, suggested donation per child',
    url: '/farm-animal-time',
  },
  giveaway: {
    title:
      'Community Giveaway & Donation Pickup | Montessori Skye View',
    description:
      'Las Vegas residents can pick up donated goods on site. Present a DL or passport with a Las Vegas address. Household pickup and storage-fee shelf options available.',
    keywords:
      'community giveaway Las Vegas, donation pickup Las Vegas, storage-fee thrift, resident giveaway swap',
    url: '/giveaway',
  },
  teach: {
    title: 'Teach with the co-op | Montessori Skye View',
    description:
      'Sign up for preschool, elementary, kindergarten, or structured free time. Half-hour blocks from 9:00 to 4:00, with family contribution hours.',
    keywords:
      'teach Montessori co-op Las Vegas, parent volunteer hours, kindergarten signup, structured free time',
    url: '/teach',
  },
  familyBusinessPartners: {
    title:
      'Support Montessori Skye View',
    description:
      'Meet family-owned businesses and community partners acknowledged for supporting the Skye View Montessori cooperative in Las Vegas.',
    keywords:
      'Montessori family businesses Las Vegas, community partners, cooperative sponsors, Skye View supporters',
    url: '/family-business-partners',
  },
};
