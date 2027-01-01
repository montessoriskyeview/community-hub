import {
  homeSeoDescription,
  homeSeoKeywords,
  homeSeoTitle,
} from '../../config/publicCopy';

export interface RouteSEOConfig {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url: string;
  type?: 'website' | 'article' | 'profile';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
}

export const ROUTE_SEO_CONFIGS: Record<string, RouteSEOConfig> = {
  home: {
    title: homeSeoTitle,
    description: homeSeoDescription,
    keywords: `${homeSeoKeywords}, Farm Animal Time, community giveaway Las Vegas, Skye View`,
    url: '/',
  },
  location: {
    title: 'Montessori School in Skye Canyon | Northwest Las Vegas',
    description:
      'Homeschool cooperative in Northwest Las Vegas and a homeschool group in North Las Vegas. Private campus in Skye Canyon (89149). The address is shared when we schedule your tour.',
    keywords:
      'Montessori school Skye Canyon, homeschool cooperative Northwest Las Vegas, homeschool group North Las Vegas, Skye Canyon 89149',
    url: '/location',
  },
  donations: {
    title: 'Family contribution | Montessori Skye View Cooperative',
    description:
      'Montessori Skye View Cooperative is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.',
    keywords:
      'Montessori Skye View Cooperative family contribution, suggested donation, homeschool co-op Las Vegas',
    url: '/donations',
  },
  schedule: {
    title: 'Schedule & Contribution | Montessori Skye View Cooperative',
    description:
      'Part-time, full-time, and drop-in visits for preschool-aged through 8th grade. Suggested donations and the family contribution.',
    keywords:
      'Montessori Skye View Cooperative schedule, family contribution, homeschool co-op Las Vegas, preschool through 8th grade',
    url: '/schedule',
  },
  registration: {
    title: 'Co-op Membership & Registration | Montessori Skye View Cooperative',
    description:
      'Registration for preschool-aged through 8th grade. Families can join midyear. Book a tour to see the campus.',
    keywords:
      'Montessori co-op registration Las Vegas, parent cooperative membership, homeschool co-op enrollment, Las Vegas Montessori co-op',
    url: '/registration',
  },
  enrollments: {
    title: 'Enrollment | Montessori Skye View Cooperative',
    description:
      'The enrollment form is a separate step from booking a tour. Families can join midyear.',
    keywords:
      'Montessori Skye View Cooperative enrollment, homeschool co-op enrollment Las Vegas',
    url: '/enrollments',
  },
  philosophy: {
    title: 'Montessori Education in Las Vegas | Skye View',
    description:
      'Alternative education in Las Vegas through a Montessori homeschool cooperative in Skye Canyon. Preschool-aged through 8th grade, with families in the work.',
    keywords:
      'Montessori education Las Vegas, alternative education Las Vegas, Montessori cooperative philosophy, Skye Canyon',
    url: '/philosophy',
  },
  tour: {
    title: 'Book a Tour | Montessori Skye View Cooperative',
    description:
      'Book a tour of the Montessori homeschool cooperative in Las Vegas. Skye Canyon campus, preschool-aged through 8th grade. Families can join midyear.',
    keywords:
      'book a tour Montessori Skye View Cooperative, homeschool co-op tour Las Vegas, Skye Canyon campus tour',
    url: '/tour',
  },
  contact: {
    title: 'Contact Hannah Olsen | Montessori Skye View Cooperative',
    description:
      'Hannah Olsen, Director. Skye Canyon, Northwest Las Vegas (89149). The exact campus address is shared privately when a tour is scheduled.',
    keywords:
      'contact Montessori Skye View Cooperative, Hannah Olsen, Skye Canyon homeschool co-op',
    url: '/contact',
  },
  faq: {
    title: 'FAQ | Montessori Skye View Cooperative',
    description:
      'Answers for families considering Montessori Skye View Cooperative, including who it is for, schedules, contributions, and a campus tour.',
    keywords:
      'Montessori Skye View Cooperative FAQ, Skye Canyon, preschool through 8th grade, family contribution',
    url: '/faq',
  },
  privacy: {
    title: 'Privacy | Montessori Skye View Cooperative',
    description:
      'We do not sell any information. We use it only to contact you about what you request in that moment.',
    keywords:
      'Montessori Skye View Cooperative privacy, homeschool co-op privacy, family information',
    url: '/privacy',
  },
  accessibility: {
    title: 'Accessibility Statement | Montessori Skye View Cooperative',
    description:
      'Our commitment to accessibility and inclusive design. Learn about our efforts to make our website accessible to all users.',
    keywords:
      'accessibility, inclusive design, WCAG compliance, homeschool co-op accessibility, Las Vegas Montessori accessibility',
    url: '/accessibility',
  },
  nonDiscriminationPolicy: {
    title:
      'Notice of Nondiscriminatory Policy as to Students | Montessori Skye View Cooperative',
    description:
      'Read Montessori Skye View Cooperative notice of nondiscriminatory policy as to students, including race, color, national origin, and ethnic origin protections.',
    keywords:
      'nondiscrimination policy, IRS private school notice, Montessori equal opportunity admissions, race color national ethnic origin policy',
    url: '/non-discrimination-policy',
  },
  review: {
    title: 'Share Your Experience | Montessori Skye View Cooperative',
    description:
      'Share your experience with our homeschool co-op and parent cooperative. Your feedback helps other Las Vegas families.',
    keywords:
      'homeschool co-op reviews Las Vegas, Montessori Skye View Cooperative feedback, parent cooperative testimonials',
    url: '/review',
  },
  parents: {
    title: 'Parent Resources | Montessori Skye View Cooperative',
    description:
      'Access important documents, forms, and resources for co-op member families. Handbooks, agreements, and communication guidelines.',
    keywords:
      'parent resources, Montessori co-op documents, membership forms, parent handbook, Las Vegas cooperative resources',
    url: '/parents',
  },
  staffResources: {
    title: 'Staff Resources | Montessori Skye View Cooperative',
    description:
      'Confidential staff resources and materials. Access to curriculum guidelines, assessment forms, and professional development materials.',
    keywords:
      'staff resources, Montessori staff materials, curriculum guidelines, assessment forms, professional development',
    url: '/staff-resources',
  },
  fullTimeLanding: {
    title:
      'Full-Time Co-op Program | 8AM-4PM Daily | Montessori Skye View Cooperative',
    description:
      'Give your child the complete Montessori co-op experience with our full-time program. Extended hours 8AM-4PM with enriched curriculum and outdoor learning.',
    keywords:
      'full-time Montessori co-op Las Vegas, 8AM-4PM cooperative program, working parents Montessori co-op',
    url: '/schedule/full-time',
  },
  partTimeLanding: {
    title:
      'Part-Time Co-op Program | 9AM-1PM Daily | Montessori Skye View Cooperative',
    description:
      'Join our part-time Montessori co-op program. Core learning hours 9AM-1PM with focused academics, outdoor activities, and family balance.',
    keywords:
      'part-time Montessori co-op Las Vegas, 9AM-1PM cooperative program, flexible homeschool co-op schedule',
    url: '/schedule/part-time',
  },
  farmAnimalTime: {
    title: 'Farm Animal Time | Montessori Skye View Cooperative',
    description: 'Hands-on time with farm animals as part of campus life.',
    keywords: 'Farm Animal Time, Montessori Skye View Cooperative',
    url: '/farm-animal-time',
  },
  giveaway: {
    title: 'Community Giveaway | Montessori Skye View Cooperative',
    description:
      'A community sharing program through Skye View. Ask us for current details.',
    keywords: 'Community Giveaway, Montessori Skye View Cooperative',
    url: '/giveaway',
  },
  teach: {
    title: 'Teach With Us | Montessori Skye View Cooperative',
    description:
      'We’re currently welcoming families interested in sharing their talents and teaching alongside their children. Apply to teach in our classrooms.',
    keywords:
      'teach Montessori co-op Las Vegas, parent volunteer hours, kindergarten signup, structured free time',
    url: '/teach',
  },
  familyBusinessPartners: {
    title: 'Support Montessori Skye View Cooperative',
    description:
      'Montessori Skye View Cooperative is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible. Interested in supporting Montessori Skye View Cooperative? Email us at nwlvmontessori@gmail.com.',
    keywords: 'support Montessori Skye View Cooperative, family contribution',
    url: '/family-business-partners',
  },
  teachers: {
    title: 'Meet Our Teachers | Montessori Skye View Cooperative',
    description:
      'Hannah Olsen is Director and a mother of four. Families meet the guides on campus during a tour.',
    keywords:
      'Montessori Skye View Cooperative teachers, Hannah Olsen, homeschool co-op guides Las Vegas',
    url: '/teachers',
  },
  parentInvolvement: {
    title: 'Parent Involvement | Montessori Skye View Cooperative',
    description:
      'As a parent cooperative, families contribute time and skills. Teaching is the main way moms join the campus day.',
    keywords:
      'parent involvement Montessori co-op, family contribution hours, homeschool cooperative Las Vegas',
    url: '/parent-involvement',
  },
  teachRecord: {
    title: 'Contribution hours | Montessori Skye View Cooperative',
    description:
      'Family contribution hours for teaching signups at the Skye View cooperative.',
    keywords:
      'co-op contribution hours, teaching signup hours, parent volunteer hours',
    url: '/teach/record',
  },
  teachReview: {
    title: 'Review teaching requests',
    description: 'Director review for teaching signups.',
    keywords: '',
    url: '/teach/review',
  },
  teachStorage: {
    title: 'Signup storage',
    description: 'Signup storage usage.',
    keywords: '',
    url: '/teach/storage',
  },
  blog: {
    title: 'Learning Insights & Resources | Montessori Skye View Cooperative',
    description:
      'Guides for Las Vegas families on Montessori homeschool co-ops, elementary and middle school, and how a Montessori day differs from a traditional classroom.',
    keywords:
      'homeschool co-op Las Vegas, Montessori elementary Las Vegas, Montessori vs traditional school, Skye Canyon, Northwest Las Vegas',
    url: '/blog',
  },
  chess: {
    title: 'Openings practice',
    description: 'Private practice page.',
    keywords: '',
    url: '/chess',
  },
  styleGuide: {
    title: 'Style guide',
    description: 'Internal catalog of website styles.',
    keywords: '',
    url: '/style-guide',
  },
  notFound: {
    title: 'Page Not Found | Montessori Skye View Cooperative',
    description:
      "The page you're looking for doesn't exist or has been moved.",
    keywords: '',
    url: '/',
  },
};
