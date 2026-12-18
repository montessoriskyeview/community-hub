import { IBlogPost } from '../components/blog/BlogPost';

/**
 * Earlier notes on the same family searches the 2026 articles cover.
 * One article in each month of 2024, and in the 2025 months that had no article yet.
 */

const hannah: IBlogPost['author'] = {
  name: 'Hannah Olsen',
  bio: 'Director of Montessori Skye View and a mother of four',
};

const campusImages = [
  '/og-image.webp',
  '/images/home/IMG_6887-1176.webp',
  '/images/home/IMG_6887-1536.webp',
  '/images/home/IMG_6887-882.webp',
  '/images/home/IMG_6887-2048.webp',
  '/images/home/IMG_6887-936.webp',
];

function note(
  post: Omit<IBlogPost, 'author' | 'category' | 'featuredImage'> & {
    category?: string;
    image?: number;
  }
): IBlogPost {
  const { image = 0, category = 'Parent Resources', ...rest } = post;
  return {
    ...rest,
    category,
    author: hannah,
    featuredImage: campusImages[image % campusImages.length],
  };
}

export const archiveBlogPosts: IBlogPost[] = [
  note({
    id: '18',
    title: 'What a Montessori Homeschool Cooperative in Las Vegas Asks of a Family',
    excerpt:
      'A Montessori homeschool cooperative in Las Vegas keeps the parent responsible for the education and asks the family to share a real campus week.',
    publishDate: '2024-01-16',
    readTime: 6,
    tags: ['Homeschool Cooperative', 'Las Vegas', 'Montessori', 'Skye Canyon'],
    slug: 'what-a-montessori-homeschool-cooperative-asks-las-vegas',
    image: 0,
    content: `
      <p>A Montessori homeschool cooperative in Las Vegas is a campus day with a family role, not a school that takes the education over. You homeschool in Nevada. Children work with their hands, outdoors as well as inside, and every family contributes with time, resources, or a financial contribution.</p>
      <h2>What the family keeps</h2>
      <p>When compulsory attendance applies, the parent files a notice of intent to homeschool with the school district where the child lives. Start with the <a href="https://doe.nv.gov/offices/craleo/nevada-homeschooling/">Nevada Department of Education</a> and the <a href="https://www.ccsd.net/resources/homeschool">Clark County homeschool instructions</a>. We do not file that notice. On a tour, ask which parts of the plan happen on campus and which parts stay at home.</p>
      <h2>What the week looks like</h2>
      <p>Montessori Skye View meets on a private campus in Skye Canyon, Northwest Las Vegas (89149). Children are preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade. Part-time is Monday through Thursday, 9:00 to 1:00. Full-time is Monday through Friday, 8:00 to 4:00. Drop-in visits are arranged ahead of time. The suggested donation for each rhythm is on the <a href="/schedule">schedule and contribution</a> page.</p>
      <blockquote>"Cooperative means the family still directs the education, and still shows up for the week."</blockquote>
      <p>The fuller note is <a href="/blog/montessori-homeschool-cooperative-las-vegas">Montessori homeschool cooperative in Las Vegas</a>. <a href="/tour">Book a tour</a> and tell us the ages you need to see. If you want to teach, start at <a href="/teach">teach with us</a>.</p>
    `,
  }),
  note({
    id: '19',
    title: 'A Montessori School in Skye Canyon, From the Morning Drop-Off',
    excerpt:
      'Families searching for a Montessori school in Skye Canyon usually want the campus close to home, for more than one age, without a drive across the valley.',
    publishDate: '2024-02-20',
    readTime: 6,
    tags: ['Montessori School', 'Skye Canyon', 'Northwest Las Vegas', 'Homeschool'],
    slug: 'montessori-school-skye-canyon-morning',
    image: 1,
    content: `
      <p>A Montessori school in Skye Canyon, for the families who type that search, is a morning they can picture: a short drive inside the northwest valley, a child who stays with real work, and a place that can still fit a sibling. Montessori Skye View is that campus, and it is a homeschool cooperative. The exact address is shared when a tour is scheduled, for the children's privacy.</p>
      <h2>What you can see in the first half hour</h2>
      <p>Ask to arrive during work time. Look for a child choosing work and staying with it, a guide offering a lesson to one child or a small group, and mixed ages in the same community. Outdoor time is part of the day. Desert light, gardens, and weather are used as teachers, not held back as a reward.</p>
      <h2>Who the morning is for</h2>
      <p>Preschool-aged children through 8th grade can belong here. Kindergarten is its own program. The bands are Preschool, Kindergarten, Lower Elementary, Upper Elementary, and Middle School. A family with a kindergartner and an older child can ask one question: can both of them be known here?</p>
      <blockquote>"If the drive only works on a quiet Sunday, it is the wrong campus."</blockquote>
      <p>Read <a href="/blog/montessori-school-skye-canyon">a Montessori school in Skye Canyon</a> for the current description of the day, then <a href="/tour">book a tour</a> during work time.</p>
    `,
  }),
  note({
    id: '20',
    title: 'A Homeschool Cooperative in Northwest Las Vegas for Siblings',
    excerpt:
      'A homeschool cooperative in Northwest Las Vegas is easier to keep when more than one child can share the same campus and the same drive.',
    publishDate: '2024-03-19',
    readTime: 6,
    tags: ['Homeschool Cooperative', 'Northwest Las Vegas', 'Skye Canyon', '89149'],
    slug: 'homeschool-cooperative-northwest-las-vegas-siblings',
    image: 2,
    content: `
      <p>A homeschool cooperative in Northwest Las Vegas has to work for the whole car, not only for the child who started the search. Skye Canyon sits in the 89149 area. For many northwest families that drive is an ordinary school morning. For a family coming from the far side of the valley, the same drive can decide the fit before the philosophy does.</p>
      <h2>Why mixed ages matter for siblings</h2>
      <p>A younger child can watch older work. An older student can still belong when a sibling is just starting. The community runs from preschool-aged through 8th grade, so a program that ends at kindergarten does not force a second search the year a child is settled. Kindergarten is its own program. Middle school runs through 8th grade.</p>
      <h2>What you still do as the parent</h2>
      <p>You homeschool in Nevada. When compulsory attendance applies, file a notice of intent with the district where the child lives. The <a href="https://doe.nv.gov/offices/craleo/nevada-homeschooling/">Nevada Department of Education</a> explains the notice, and <a href="https://www.ccsd.net/resources/homeschool">Clark County</a> explains local submission. Part-time, full-time, and drop-in rhythms, and the suggested donation for each, are on the <a href="/schedule">schedule and contribution</a> page.</p>
      <blockquote>"Ask whether the older child and the younger child can both be known in the same week."</blockquote>
      <p>Continue with <a href="/blog/homeschool-cooperative-northwest-las-vegas">homeschool cooperative in Northwest Las Vegas</a>. <a href="/tour">Book a tour</a> and name both ages.</p>
    `,
  }),
  note({
    id: '21',
    title: 'Alternative Education in Las Vegas, Said Plainly',
    excerpt:
      'Alternative education in Las Vegas is a wide phrase. Here it means a homeschool co-op, Montessori work, and a family that stays responsible.',
    publishDate: '2024-04-16',
    readTime: 5,
    tags: ['Alternative Education', 'Las Vegas', 'Homeschool', 'Montessori'],
    slug: 'alternative-education-las-vegas-plainly',
    image: 3,
    content: `
      <p>Alternative education in Las Vegas shows up in searches next to microschools, online programs, and pods that meet in a living room. The useful question is narrower: what does the child do all morning, and what does the family still own?</p>
      <h2>What we mean by it</h2>
      <p>At Montessori Skye View the alternative is concrete. Children choose work in a prepared room. A guide gives a lesson, then lets the practice continue. Ages are mixed. Outdoor time is part of the learning. Parents homeschool in Nevada and share the community with time, resources, or a financial contribution. It is a campus in Skye Canyon, Northwest Las Vegas (89149), for preschool-aged children through 8th grade.</p>
      <h2>What to compare it with</h2>
      <p>A conventional classroom moves a group through the same lesson. An online program can be done from the kitchen table. A casual homeschool meetup rotates houses. This day has a director, a campus, and a rhythm: Monday through Thursday, 9:00 to 1:00, or Monday through Friday, 8:00 to 4:00. Drop-in visits are arranged ahead of time.</p>
      <blockquote>"Ask what the child repeats tomorrow, not what the brochure calls the program."</blockquote>
      <p>The longer note is <a href="/blog/alternative-education-las-vegas">alternative education in Las Vegas</a>. The <a href="/philosophy">philosophy</a> page is the short version of how families share the room. <a href="/tour">Book a tour</a> when you want to see the morning.</p>
    `,
  }),
  note({
    id: '22',
    title: 'Montessori Education in Las Vegas: The First Hour',
    excerpt:
      'Montessori education in Las Vegas is easier to judge in the first hour of work time than in a list of materials or a mission statement.',
    publishDate: '2024-05-21',
    readTime: 6,
    tags: ['Montessori Education', 'Las Vegas', 'Child-Led Learning', 'Skye Canyon'],
    slug: 'montessori-education-las-vegas-first-hour',
    image: 4,
    content: `
      <p>Montessori education in Las Vegas varies more than the name suggests. Some programs use the materials in a conventional day. Some stop at kindergarten. The hour that tells you the truth is a working morning: who chooses the work, how long a child may stay with it, and whether older and younger children share the room.</p>
      <h2>What to watch</h2>
      <p>Look for concentration, a lesson given to one child or a small group, and practical work that is respected. The <a href="https://amshq.org/about-montessori/">American Montessori Society</a> description of child-chosen work and mixed ages is a useful checklist. Our campus adds the outdoors. The grounds are part of the classroom.</p>
      <h2>Where that hour happens</h2>
      <p>Montessori Skye View is a homeschool cooperative on a private campus in Skye Canyon. Kindergarten is its own program. Elementary and middle school continue through 8th grade, so the first hour you see in preschool can still be the same community years later. You remain the homeschooling parent. We share the campus address when we schedule a tour.</p>
      <blockquote>"The label matters less than the morning you are willing to sit through."</blockquote>
      <p>Read <a href="/blog/montessori-education-las-vegas">Montessori education in Las Vegas</a>, then <a href="/tour">book a tour</a> during work time. Notes on <a href="/blog/magic-of-montessori-child-led-learning">child-led learning</a> describe the habits that hour is built on.</p>
    `,
  }),
  note({
    id: '23',
    title: 'Private Schools in Las Vegas, and the Listing That Does Not Match',
    excerpt:
      'Private schools in Las Vegas fill a crowded list. A Montessori homeschool cooperative belongs in that comparison, and it should say how it differs.',
    publishDate: '2024-06-18',
    readTime: 6,
    tags: ['Private Schools', 'Las Vegas', 'Homeschool Cooperative', 'Skye Canyon'],
    slug: 'private-schools-las-vegas-and-the-co-op',
    image: 5,
    content: `
      <p>Private schools in Las Vegas are the search families use when they want a smaller day than the neighborhood school. The results mix college-prep academies, religious schools, and preschools. A homeschool cooperative on a private campus rarely looks like those listings, and it should not pretend to.</p>
      <h2>What that search is usually asking</h2>
      <p>Parents tend to care about who the other children are, how small the day feels, whether the approach stays consistent, and what the family gives each month. Those questions are fair here. The day is small on purpose. Homeschool parents teach alongside guides. Children are preschool-aged through 8th grade. The suggested donation for each rhythm is on the <a href="/schedule">schedule and contribution</a> page. Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.</p>
      <h2>What stays different</h2>
      <p>You homeschool in Nevada. The cooperative does not replace the notice of intent you file with your school district. Every family contributes with time, resources, or a financial contribution. The campus is in Skye Canyon, Northwest Las Vegas (89149). We share the street address when the tour is on the calendar.</p>
      <blockquote>"If you need a conventional private school, say so. This page is for the family who wanted that list and then wanted something quieter."</blockquote>
      <p>The current comparison is <a href="/blog/private-schools-las-vegas">private schools in Las Vegas</a>. <a href="/tour">Book a tour</a> when you want the campus, not the category.</p>
    `,
  }),
  note({
    id: '24',
    title: 'A Homeschool Group in Las Vegas With a Campus',
    excerpt:
      'A homeschool group in Las Vegas can be a rotating meetup or a campus with a director. The week feels different, and the drive should be one you can keep.',
    publishDate: '2024-07-16',
    readTime: 5,
    tags: ['Homeschool Group', 'Las Vegas', 'Skye Canyon', 'Parent Cooperative'],
    slug: 'homeschool-group-las-vegas-with-a-campus',
    image: 0,
    content: `
      <p>A homeschool group in Las Vegas is often the search that starts after a family has decided to homeschool and wants other children in the week. Some groups rotate houses and share a subject for an hour. This one has a campus, a director, and a day built around Montessori work.</p>
      <h2>What the group is for</h2>
      <p>Children see the same mixed-age community across the week. A younger child watches older work. An older student still belongs when a sibling is just starting. The group is in person, on a private campus in Skye Canyon. It is a place you drive to on a Tuesday in March, not a packet you pick up.</p>
      <h2>What joining asks</h2>
      <p>Part-time is Monday through Thursday, 9:00 to 1:00. Full-time is Monday through Friday, 8:00 to 4:00. Hannah Olsen screens new volunteers. The first classes a new teacher leads are supervised. If you want to teach and bring your children, start at <a href="/teach">teach with us</a>. The suggested donation is on the <a href="/schedule">schedule and contribution</a> page. Read it before you visit.</p>
      <blockquote>"Name the drive you can keep in February, not only the one that looks fine on a quiet Sunday."</blockquote>
      <p>Read <a href="/blog/homeschool-group-las-vegas">a homeschool group in Las Vegas</a>. North Las Vegas families can continue with <a href="/blog/homeschool-group-north-las-vegas">a homeschool group in North Las Vegas</a>. Then <a href="/tour">book a tour</a>.</p>
    `,
  }),
  note({
    id: '25',
    title: 'A Homeschool Group in North Las Vegas: The Drive to Skye Canyon',
    excerpt:
      'A homeschool group in North Las Vegas has to answer a practical question first: is the drive to Skye Canyon one your family can keep?',
    publishDate: '2024-08-20',
    readTime: 5,
    tags: ['Homeschool Group', 'North Las Vegas', 'Skye Canyon', 'Montessori'],
    slug: 'homeschool-group-north-las-vegas-drive',
    image: 1,
    content: `
      <p>A homeschool group in North Las Vegas is a wide search, because the city is wide. A group that meets near the house one semester can be a long drive the next, once traffic and a second child's schedule are real. Skye Canyon sits in the northwest valley, in the 89149 area. For many North Las Vegas neighborhoods that drive is ordinary. For others it decides the fit.</p>
      <h2>What you are driving to</h2>
      <p>Montessori Skye View is a homeschool group for North Las Vegas families, meeting on a private campus. Children are preschool-aged through 8th grade. Kindergarten is its own program. Parents teach, children work hands-on and outdoors, and every family contributes with time, resources, or a financial contribution. We share the exact campus address when the tour is scheduled.</p>
      <h2>How to judge the trip</h2>
      <p>Ask us for a sense of the drive from your part of the city when you book. Then visit on a weekday morning, not only on a weekend errand. Part-time ends at 1:00, which is the trip you would make four days a week. Full-time runs to 4:00. Drop-in visits are arranged ahead of time when neither rhythm is the fit.</p>
      <blockquote>"The right group is the one you can still reach in March."</blockquote>
      <p>The current note is <a href="/blog/homeschool-group-north-las-vegas">a homeschool group in North Las Vegas</a>. <a href="/tour">Book a tour</a> and tell us which neighborhood you are leaving from.</p>
    `,
  }),
  note({
    id: '26',
    title: 'What to Ask on a Tour of a Las Vegas Homeschool Co-op',
    excerpt:
      'A tour of a Montessori homeschool cooperative in Las Vegas should answer the drive, the ages, the family role, and what stays at home.',
    publishDate: '2024-09-17',
    readTime: 6,
    tags: ['Homeschool Cooperative', 'Las Vegas', 'Tour', 'Montessori'],
    slug: 'questions-for-a-las-vegas-homeschool-co-op-tour',
    image: 2,
    content: `
      <p>Families comparing a Montessori homeschool cooperative in Las Vegas learn more from one working morning than from a second website. Bring the questions you cannot answer from the kitchen table.</p>
      <h2>Questions worth asking out loud</h2>
      <ul>
        <li>Which ages share a room, and is kindergarten its own program?</li>
        <li>What does a child do for the first hour, and who chooses that work?</li>
        <li>Where is the outdoors in the day, and what do children actually do there?</li>
        <li>Which parts of the educational plan happen on campus, and which parts stay at home?</li>
        <li>What does a new volunteer teach first, and who is in the room?</li>
      </ul>
      <h2>What we will already have ready</h2>
      <p>The campus is in Skye Canyon, Northwest Las Vegas (89149). Children are preschool-aged through 8th grade. Middle school runs through 8th grade. Part-time is Monday through Thursday, 9:00 to 1:00. Full-time is Monday through Friday, 8:00 to 4:00. The suggested donation is on the <a href="/schedule">schedule and contribution</a> page, so the tour can stay on your child. Hannah screens new volunteers, and the first classes are supervised.</p>
      <blockquote>"Write the answers down the same day. Memory tidies a visit."</blockquote>
      <p>Use <a href="/blog/how-to-choose-a-montessori-homeschool-co-op-las-vegas">how to choose a Montessori homeschool co-op in Las Vegas</a> as the longer checklist. Then <a href="/tour">book a tour</a>.</p>
    `,
  }),
  note({
    id: '27',
    title: 'Montessori or a Traditional Day in Las Vegas',
    excerpt:
      'Las Vegas families comparing a Montessori homeschool co-op with a traditional classroom can use one morning, not a personality quiz.',
    publishDate: '2024-10-15',
    readTime: 6,
    tags: ['Montessori', 'Traditional School', 'Las Vegas', 'Homeschool'],
    slug: 'montessori-or-traditional-day-las-vegas',
    image: 3,
    content: `
      <p>Montessori and a traditional classroom do not feel the same, and neither one is a personality type. Traditional rooms are built to move a group through the same lesson. A Montessori homeschool cooperative in Las Vegas is built so a child can stay with meaningful work, in a mixed-age community, with the family still responsible for the education.</p>
      <h2>What you would notice by lunch</h2>
      <p>In a traditional day, the clock changes the subject for everyone. Here, a guide offers a lesson when a child is ready, and the child practices. Outdoor time is part of the work. A younger child sees what is ahead. An older child strengthens a skill by helping. Kindergarten is its own program, not a holding year before a conventional first grade.</p>
      <h2>What the comparison does not decide</h2>
      <p>Research that compares the two approaches is uneven, because families who seek Montessori are not a random sample. The useful test is the morning you observe. If elementary or middle school is the real question, the community here continues through 8th grade on the Skye Canyon campus.</p>
      <blockquote>"Stay long enough to see a child return to the same work."</blockquote>
      <p>The fuller guide is <a href="/blog/montessori-vs-traditional-school-las-vegas">Montessori vs traditional school</a>. <a href="/tour">Book a tour</a> during work time, not only for a walkthrough after the children have left.</p>
    `,
  }),
  note({
    id: '28',
    title: 'Elementary Through 8th Grade in Northwest Las Vegas',
    excerpt:
      'Elementary and middle school in a Northwest Las Vegas homeschool co-op, for families who need the years after kindergarten to stay close to home.',
    publishDate: '2024-11-19',
    readTime: 6,
    tags: ['Elementary', 'Middle School', 'Northwest Las Vegas', 'Montessori'],
    category: 'Elementary Education',
    slug: 'elementary-through-eighth-northwest-las-vegas',
    image: 4,
    content: `
      <p>Most Montessori programs families find first in Las Vegas are preschools. A homeschool cooperative in Northwest Las Vegas that continues through 8th grade answers a later question while the child is still young: where does this go after kindergarten?</p>
      <h2>What changes after the early years</h2>
      <p>Early work is often concentration, order, and practical life. Elementary students usually want the why, and they can follow a project across days. Upper elementary and middle school students can take on more of the planning: research, writing, and responsibility to younger children. The guide still offers a lesson when a student is ready. The student still practices.</p>
      <h2>Why the geography belongs in the decision</h2>
      <p>A program that looks ideal on a website can be a long drive from Skye Canyon and the 89149 area. Starting with Northwest Las Vegas keeps the daily drive inside the choice. Kindergarten is its own program. The bands after that are Lower Elementary, Upper Elementary, and Middle School through 8th grade. Because you homeschool in Nevada, ask on a tour which parts of the week happen on campus and which parts you will keep at home.</p>
      <blockquote>"A community that ends at kindergarten forces another search just as a child is settled."</blockquote>
      <p>Read <a href="/blog/montessori-elementary-middle-school-northwest-las-vegas">Montessori elementary and middle school in Northwest Las Vegas</a>. <a href="/tour">Book a tour</a> and say which age band you need to see.</p>
    `,
  }),
  note({
    id: '29',
    title: 'A December Week at the Skye Canyon Homeschool Group',
    excerpt:
      'What a homeschool group in Las Vegas still looks like in December: the same campus, the same work, and a week you can describe to a grandparent.',
    publishDate: '2024-12-17',
    readTime: 5,
    tags: ['Homeschool Group', 'Skye Canyon', 'Las Vegas', 'Campus Life'],
    slug: 'december-week-skye-canyon-homeschool-group',
    image: 5,
    content: `
      <p>A homeschool group in Las Vegas is easier to trust after you have pictured an ordinary week, including one in December when family travel and shorter days press on the schedule. The work does not turn into a party week. Children still choose work. Guides still give lessons. Outdoor time still happens, with jackets.</p>
      <h2>The rhythms that do not change</h2>
      <p>Part-time remains Monday through Thursday, 9:00 to 1:00. Full-time remains Monday through Friday, 8:00 to 4:00. Families can join midyear, including after a traditional semester has already started. The suggested donation for the rhythm you want is on the <a href="/schedule">schedule and contribution</a> page. Every family contributes with time, resources, or a financial contribution.</p>
      <h2>What December is a good time to ask</h2>
      <p>Ask what a kindergartner does on a cold morning, and what an older student does when a project runs longer than a week. The campus is in Skye Canyon, for preschool-aged children through 8th grade. If you are coming from North Las Vegas, ask about the drive in winter traffic before you fall in love with a photograph.</p>
      <blockquote>"An ordinary Thursday tells you more than a special event."</blockquote>
      <p>Start with <a href="/blog/homeschool-group-las-vegas">a homeschool group in Las Vegas</a> or <a href="/blog/montessori-school-skye-canyon">a Montessori school in Skye Canyon</a>. <a href="/tour">Book a tour</a> on a working day.</p>
    `,
  }),
  note({
    id: '30',
    title: 'Starting Midyear at a Montessori Homeschool Cooperative in Las Vegas',
    excerpt:
      'A Montessori homeschool cooperative in Las Vegas can take a family after the traditional year has started. The notice of intent and the tour still come first.',
    publishDate: '2025-01-21',
    readTime: 6,
    tags: ['Homeschool Cooperative', 'Las Vegas', 'Midyear', 'Montessori'],
    slug: 'midyear-montessori-homeschool-cooperative-las-vegas',
    image: 0,
    content: `
      <p>A Montessori homeschool cooperative in Las Vegas does not have to wait for August. Families join midyear, including after a traditional school year has already started. The child still needs a morning that makes sense, and the parent still owns the homeschool plan.</p>
      <h2>What to line up before the first day</h2>
      <p>When compulsory attendance applies, file a notice of intent with the school district where the child lives. The <a href="https://doe.nv.gov/offices/craleo/nevada-homeschooling/">Nevada Department of Education</a> and <a href="https://www.ccsd.net/resources/homeschool">Clark County</a> explain that step. We do not file it for you. Then visit during work time so you see the room your child would actually enter, not an empty campus.</p>
      <h2>How the week can start</h2>
      <p>Part-time is Monday through Thursday, 9:00 to 1:00, for families who want core learning and afternoons at home. Full-time is Monday through Friday, 8:00 to 4:00, for families who need a longer day. Drop-in visits are arranged ahead of time when you are still deciding. Suggested donations are on the <a href="/schedule">schedule and contribution</a> page. Children are preschool-aged through 8th grade on the Skye Canyon campus.</p>
      <blockquote>"Midyear is a fine time to start. It is a poor time to skip the visit."</blockquote>
      <p>Read <a href="/blog/montessori-homeschool-cooperative-las-vegas">Montessori homeschool cooperative in Las Vegas</a>, then <a href="/tour">book a tour</a> and tell us the month you have in mind.</p>
    `,
  }),
  note({
    id: '31',
    title: 'Who Searches for a Montessori School in Skye Canyon',
    excerpt:
      'The search for a Montessori school in Skye Canyon usually comes from a family that wants the campus in the neighborhood, for more than the preschool years.',
    publishDate: '2025-02-18',
    readTime: 5,
    tags: ['Montessori School', 'Skye Canyon', 'Northwest Las Vegas', 'Homeschool'],
    slug: 'who-searches-montessori-school-skye-canyon',
    image: 1,
    content: `
      <p>A Montessori school in Skye Canyon is the search of a family that already lives in the northwest, or is about to, and does not want a long drive toward Henderson for a program that stops at kindergarten. They want real Montessori work, close to home, for more than one age.</p>
      <h2>What they are hoping is true</h2>
      <p>They hope the campus is actually in Skye Canyon, in the 89149 area, and that a kindergartner and an older sibling can both be part of it. They hope the morning is hands-on. They hope outdoor time is normal. Montessori Skye View is a homeschool cooperative on a private campus here. Kindergarten is its own program. Middle school runs through 8th grade. The street address is shared when a tour is scheduled.</p>
      <h2>What they still need to decide</h2>
      <p>Homeschooling in Nevada stays with the parent. The cooperative is the community and the campus day, part-time or full-time. A family comparing that with a conventional private school should say so on the tour. The <a href="/philosophy">philosophy</a> page explains how parents share the room. The <a href="/schedule">schedule and contribution</a> page explains the rhythms and the suggested donation.</p>
      <blockquote>"Close to home only counts if the work, and the ages, are the ones you need."</blockquote>
      <p>The current page is <a href="/blog/montessori-school-skye-canyon">a Montessori school in Skye Canyon</a>. <a href="/tour">Book a tour</a> and tell us where you are driving from.</p>
    `,
  }),
  note({
    id: '32',
    title: 'The 89149 Drive to a Homeschool Cooperative in Northwest Las Vegas',
    excerpt:
      'A homeschool cooperative in Northwest Las Vegas lives or dies on the 89149 drive. Skye Canyon is close for some families and a decision for others.',
    publishDate: '2025-03-18',
    readTime: 5,
    tags: ['Homeschool Cooperative', 'Northwest Las Vegas', '89149', 'Skye Canyon'],
    slug: 'drive-homeschool-cooperative-northwest-las-vegas',
    image: 2,
    content: `
      <p>A homeschool cooperative in Northwest Las Vegas should be judged on a weekday morning, from your own driveway. Skye Canyon is in the 89149 area. That is an ordinary trip for many northwest neighborhoods. It is the whole decision for a family whose other option is five minutes from the house and a poor fit.</p>
      <h2>What the drive is buying</h2>
      <p>A private campus. Mixed ages from preschool-aged through 8th grade. Kindergarten as its own program. Hands-on work and outdoor time. Parents who teach, with Hannah screening new volunteers and supervising the first classes. A suggested donation published on the <a href="/schedule">schedule and contribution</a> page, for part-time (Monday through Thursday, 9:00 to 1:00) or full-time (Monday through Friday, 8:00 to 4:00).</p>
      <h2>What the drive does not replace</h2>
      <p>You still file your own notice of intent when compulsory attendance applies. See the <a href="https://doe.nv.gov/offices/craleo/nevada-homeschooling/">Nevada Department of Education</a> and <a href="https://www.ccsd.net/resources/homeschool">Clark County</a>. We share the exact campus address when the tour is scheduled, so the children's privacy stays intact until you are actually coming.</p>
      <blockquote>"Time the trip on a Tuesday, then decide."</blockquote>
      <p>Read <a href="/blog/homeschool-cooperative-northwest-las-vegas">homeschool cooperative in Northwest Las Vegas</a>. <a href="/tour">Book a tour</a> and we will talk through the drive from your neighborhood.</p>
    `,
  }),
  note({
    id: '33',
    title: 'Alternative Education in Las Vegas After a Traditional Year',
    excerpt:
      'Alternative education in Las Vegas, for a family leaving a traditional year, should be a day you can describe by lunch, with the homeschool role made plain.',
    publishDate: '2025-04-15',
    readTime: 6,
    tags: ['Alternative Education', 'Las Vegas', 'Homeschool', 'Montessori'],
    slug: 'alternative-education-las-vegas-after-a-traditional-year',
    image: 3,
    content: `
      <p>Alternative education in Las Vegas becomes a serious search when a traditional year has already shown a family what they do not want to repeat. The next step is not a new label. It is a morning that fits the child, and a legal plan the parent can keep.</p>
      <h2>What changes when you leave a traditional classroom</h2>
      <p>The clock no longer changes the subject for the whole room. A child may stay with work. Lessons are given to one child or a small group. Ages mix, so the year ahead is visible in the room. You homeschool in Nevada. When compulsory attendance applies, you file a notice of intent with the district where the child lives. That filing is yours. The campus is the community.</p>
      <h2>How to try the change without guessing</h2>
      <p>Visit Montessori Skye View during work time. The campus is in Skye Canyon, Northwest Las Vegas (89149), for preschool-aged children through 8th grade. Kindergarten is its own program. Families join midyear. Part-time and full-time rhythms, and the suggested donation for each, are on the <a href="/schedule">schedule and contribution</a> page. If you want the house and the co-op to feel like the same idea, read <a href="/blog/supporting-child-independence-montessori-parents">supporting independence</a>.</p>
      <blockquote>"Leave with a sentence you could say at dinner about what your child would do at 9:30."</blockquote>
      <p>Continue with <a href="/blog/alternative-education-las-vegas">alternative education in Las Vegas</a> and <a href="/blog/montessori-vs-traditional-school-las-vegas">Montessori vs traditional school</a>. <a href="/tour">Book a tour</a> when you are ready to see a working morning.</p>
    `,
  }),
  note({
    id: '34',
    title: 'Montessori Education in Las Vegas Once Kindergarten Is the Question',
    excerpt:
      'Montessori education in Las Vegas gets more specific when kindergarten is its own decision, and the family wants the years after it in the same community.',
    publishDate: '2025-08-19',
    readTime: 6,
    tags: ['Montessori Education', 'Kindergarten', 'Las Vegas', 'Skye Canyon'],
    slug: 'montessori-education-las-vegas-kindergarten',
    image: 4,
    content: `
      <p>Montessori education in Las Vegas is often described as a preschool. Kindergarten is where that description gets tested. Families want to know whether the next year is a conventional classroom or another year of hands-on work, with reading, writing, and number work growing out of materials the child already trusts.</p>
      <h2>Kindergarten as its own program</h2>
      <p>Kindergarten at Montessori Skye View is its own program. It is not leftover preschool, and it is not folded into lower elementary without a name. On a tour, ask what a kindergartner does in the morning, and ask what lower elementary looks like the year after. Continuity is the reason to stay. The same campus continues through 8th grade.</p>
      <h2>What the education looks like in the room</h2>
      <p>A guide observes, offers a lesson, and protects a stretch of uninterrupted work. Mixed ages mean a kindergartner sees older students and is seen by younger ones. Outdoor work stays part of the day. You homeschool in Nevada, on a private campus in Skye Canyon. The <a href="https://amshq.org/about-montessori/">American Montessori Society</a> notes on child-chosen work are a fair outside description of what to watch.</p>
      <blockquote>"Ask to see kindergarten, then ask to see the year after it."</blockquote>
      <p>Read <a href="/blog/montessori-education-las-vegas">Montessori education in Las Vegas</a> and <a href="/blog/montessori-elementary-middle-school-northwest-las-vegas">Montessori elementary and middle school in Northwest Las Vegas</a>. <a href="/tour">Book a tour</a> and say that kindergarten is the question.</p>
    `,
  }),
  note({
    id: '35',
    title: 'When Private Schools in Las Vegas Are the Wrong List',
    excerpt:
      'Private schools in Las Vegas are the wrong list when what you wanted was a homeschool group, a smaller day, and a family role you can name.',
    publishDate: '2025-09-16',
    readTime: 6,
    tags: ['Private Schools', 'Las Vegas', 'Homeschool Cooperative', 'Skye Canyon'],
    slug: 'private-schools-las-vegas-wrong-list',
    image: 5,
    content: `
      <p>Private schools in Las Vegas are a reasonable search, and sometimes the wrong pile of results. A family can want a small campus and a consistent approach, then discover they also want to remain the homeschooling parent. That second hope is a cooperative, and it will not look like the academy listings.</p>
      <h2>How to tell the lists apart</h2>
      <p>A private school enrolls the child and runs the educational program. A homeschool cooperative in Las Vegas keeps that responsibility with the parent and shares a campus day. At Montessori Skye View, every family contributes with time, resources, or a financial contribution. The amount we suggest is a donation, published on the <a href="/schedule">schedule and contribution</a> page. The organization is a nonprofit with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.</p>
      <h2>Who still belongs on a tour</h2>
      <p>Families who started on the private-school list are welcome. Come see preschool-aged children through 8th grade working on a private campus in Skye Canyon. Ask about part-time and full-time. Ask what you would still do at home. If the fit is a conventional private school after all, you will know by the end of the morning.</p>
      <blockquote>"Start from the list you typed. Stay for the role you are actually willing to keep."</blockquote>
      <p>Read <a href="/blog/private-schools-las-vegas">private schools in Las Vegas</a> and <a href="/blog/homeschool-group-las-vegas">a homeschool group in Las Vegas</a>. <a href="/tour">Book a tour</a> when you want the campus itself.</p>
    `,
  }),
  note({
    id: '36',
    title: 'How a Homeschool Group in Las Vegas Shares the Room',
    excerpt:
      'A homeschool group in Las Vegas that shares the teaching still has a director, a screen for new volunteers, and a day the children can count on.',
    publishDate: '2025-10-21',
    readTime: 6,
    tags: ['Homeschool Group', 'Las Vegas', 'Parent Cooperative', 'Teaching'],
    slug: 'homeschool-group-las-vegas-shares-the-room',
    image: 0,
    content: `
      <p>A homeschool group in Las Vegas can mean many adults taking turns, or it can mean a campus where parents teach inside a day that already has a shape. Montessori Skye View is the second kind. Children know who will be there. The work is Montessori. The family still homeschools.</p>
      <h2>How teaching is shared</h2>
      <p>Homeschool parents teach. Hannah Olsen screens new volunteers. The first classes a new teacher leads are supervised. A background check is part of vetting unless the volunteer has homeschooled her own children, in which case screening plus those supervised classes is the path. If you have a subject you can share, start at <a href="/teach">teach with us</a>. Bringing your own children is part of why many families teach.</p>
      <h2>What the children experience</h2>
      <p>The room is mixed-age, preschool-aged through 8th grade, on a private campus in Skye Canyon. Kindergarten is its own program. Practical life, lessons for one child or a small group, and outdoor time fill the morning. Part-time runs Monday through Thursday, 9:00 to 1:00. Full-time runs Monday through Friday, 8:00 to 4:00. Contribution of time is one way a family participates. Resources and a financial contribution are the others. Amounts are on the <a href="/schedule">schedule and contribution</a> page.</p>
      <blockquote>"Shared teaching still needs one person who knows who is in the room."</blockquote>
      <p>Read <a href="/blog/homeschool-group-las-vegas">a homeschool group in Las Vegas</a>. The <a href="/philosophy">philosophy</a> page is the short version of the family role. <a href="/tour">Book a tour</a> if you want to see the room before you offer to teach.</p>
    `,
  }),
  note({
    id: '37',
    title: 'A Homeschool Group in North Las Vegas From Preschool Through 8th Grade',
    excerpt:
      'A homeschool group in North Las Vegas that runs through 8th grade lets a family ask one question for more than one child.',
    publishDate: '2025-11-18',
    readTime: 6,
    tags: ['Homeschool Group', 'North Las Vegas', 'Middle School', 'Skye Canyon'],
    slug: 'homeschool-group-north-las-vegas-through-eighth',
    image: 1,
    content: `
      <p>A homeschool group in North Las Vegas is often found by a preschool parent and outgrown by an elementary one. A group that runs through 8th grade lets you ask a better question now: can this still be right when one child is in kindergarten and another is in middle school?</p>
      <h2>The ages on this campus</h2>
      <p>Montessori Skye View serves preschool-aged children through 8th grade. Kindergarten is its own program. After that the bands are Lower Elementary, Upper Elementary, and Middle School. Mixed ages are the method, not a staffing shortcut. A North Las Vegas family with more than one child feels a second search more than once if the first program ends early.</p>
      <h2>The drive, still first</h2>
      <p>The campus is in Skye Canyon, Northwest Las Vegas (89149). Ask whether that trip from your part of North Las Vegas is one you can keep four mornings a week. We share the exact address when we schedule a tour. You homeschool in Nevada and file your own notice of intent when compulsory attendance applies. The suggested donation for part-time, full-time, or an arranged drop-in is on the <a href="/schedule">schedule and contribution</a> page.</p>
      <blockquote>"Choose for the child you have and the sibling who is coming up behind."</blockquote>
      <p>Read <a href="/blog/homeschool-group-north-las-vegas">a homeschool group in North Las Vegas</a> and <a href="/blog/montessori-elementary-middle-school-northwest-las-vegas">Montessori elementary and middle school in Northwest Las Vegas</a>. <a href="/tour">Book a tour</a> and name every age in the family.</p>
    `,
  }),
  note({
    id: '38',
    title: 'Keeping an Older Child at a Northwest Las Vegas Montessori Co-op',
    excerpt:
      'A homeschool cooperative in Northwest Las Vegas can still be the right place when the oldest child is past the early years and needs real work.',
    publishDate: '2025-12-16',
    readTime: 6,
    tags: ['Middle School', 'Northwest Las Vegas', 'Homeschool Cooperative', 'Montessori'],
    category: 'Elementary Education',
    slug: 'older-child-northwest-las-vegas-montessori-co-op',
    image: 2,
    content: `
      <p>A homeschool cooperative in Northwest Las Vegas has to be able to answer an older child, not only a preschool morning. Upper elementary and middle school students can manage longer projects, more of their own planning, and a real responsibility to younger children. They still need adults who know them.</p>
      <h2>What older students do here</h2>
      <p>They follow work across days: research, writing, and hands-on practice. A guide offers a lesson when the student is ready. Helping a younger child is part of how a skill settles. Outdoor time remains part of the day, not a break from it. Middle school runs through 8th grade. The campus is small on purpose, in Skye Canyon, so an older student is not passed from period to period among adults who have just met them.</p>
      <h2>What the family still carries</h2>
      <p>You homeschool in Nevada. Ask on a tour which parts of an older student's week happen on campus and which parts you will keep at home. That split should be obvious before you join. Part-time and full-time rhythms, and the suggested donation, are on the <a href="/schedule">schedule and contribution</a> page. Families can join midyear. If you can teach a subject older students need, start at <a href="/teach">teach with us</a>.</p>
      <blockquote>"The test of a preschool community is whether an older child would still choose it."</blockquote>
      <p>Continue with <a href="/blog/montessori-elementary-middle-school-northwest-las-vegas">Montessori elementary and middle school in Northwest Las Vegas</a> and <a href="/blog/homeschool-cooperative-northwest-las-vegas">homeschool cooperative in Northwest Las Vegas</a>. <a href="/tour">Book a tour</a> and ask to see the work an older student is in the middle of.</p>
    `,
  }),
];
