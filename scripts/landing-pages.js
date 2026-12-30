/**
 * Static HTML for public pages that crawlers need to read without JavaScript.
 *
 * Create React App serves one empty shell for every route. These entries give
 * each listed path a page-specific title, description, and body copy before
 * JavaScript runs. Add another object here to support a future page, then add
 * a matching Netlify rewrite above the SPA fallback.
 *
 * Strings duplicate src/config/publicCopy.ts and src/i18n/seo/routes.ts.
 * The postbuild script cannot import TypeScript.
 */

const SITE_ORIGIN = 'https://montessoriskyeview.com';

const HOME_TITLE = 'Montessori Homeschool Cooperative Las Vegas | Skye View';
const HOME_DESCRIPTION =
  'Montessori homeschool cooperative in Skye Canyon, Northwest and North Las Vegas. Homeschool group, Montessori education, and an alternative to private schools.';
const HOME_KEYWORDS =
  'Montessori homeschool cooperative Las Vegas, Montessori school Skye Canyon, homeschool cooperative Northwest Las Vegas, alternative education Las Vegas, Montessori education Las Vegas, private schools Las Vegas, homeschool group Las Vegas, homeschool group North Las Vegas, Farm Animal Time, community giveaway Las Vegas, Skye View';

const TOUR_TITLE = 'Book a Tour | Montessori Skye View';
const TOUR_DESCRIPTION =
  'Book a tour of the Montessori homeschool cooperative in Las Vegas. Skye Canyon campus, preschool-aged through 8th grade. Families can join midyear.';
const TOUR_KEYWORDS =
  'book a tour Montessori Skye View, homeschool co-op tour Las Vegas, Skye Canyon campus tour';

const homeBody = `
    <main id="main-content" class="landing-static" data-prerendered="home">
      <div class="main-container">
        <p>Montessori Skye View</p>
        <h1>Montessori homeschool cooperative in Las Vegas</h1>
        <p>Preschool-aged through 8th grade · Openings at every age · Northwest Las Vegas (89149)</p>
        <p>Looking for a Montessori school in Skye Canyon? This is a homeschool cooperative in Northwest Las Vegas, and a homeschool group in Las Vegas. Families comparing private schools in Las Vegas are welcome.</p>
        <p>
          <a class="btn-primary" href="/tour">Book a tour</a>
          <a href="/teach">Teach with us</a>
        </p>
        <h2>A day at Skye View</h2>
        <p>Children learn hands-on and outdoors in a small mixed-age community. Homeschool moms teach, and we coordinate the schedule.</p>
        <p>Drop-in visits are for families who are not choosing a full-time or part-time schedule. The suggested donation is hourly. We'll share the current amount on a tour.</p>
        <h2>Donation and contribution</h2>
        <p>Every family contributes in approved ways, either with time, resources (snacks, supplies, etc.), or a financial contribution.</p>
        <p>Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.</p>
        <p><a href="/schedule">Schedule &amp; Contribution</a></p>
        <h2>Meet Hannah</h2>
        <p>Hannah Olsen is Director and a mother of four.</p>
        <p><a href="/teachers">Our teachers</a></p>
        <h2>Teach with us</h2>
        <p>Teach with us, mama — bring your kids. Teaching time counts toward the family contribution.</p>
        <h2>Tour and contact</h2>
        <p>Montessori Skye View. Private campus in Skye Canyon, Northwest Las Vegas (89149).</p>
        <p>For privacy, we'll share the exact campus address when we schedule your tour.</p>
        <p>Call or text <a href="tel:7605340671">(760) 534-0671</a> or email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
        <p><a href="/registration">Registration</a> · <a href="/faq">FAQ</a></p>
      </div>
    </main>
`.trim();

const tourBody = `
    <main id="main-content" class="landing-static" data-prerendered="tour">
      <div class="main-container">
        <p>Montessori Skye View</p>
        <h1>Book a tour</h1>
        <p>Reply within 2 business days.</p>
        <p>No paperwork before a tour. The enrollment form is a separate step.</p>
        <p>Families can join midyear. Openings are preschool-aged through 8th grade. A tour is how a family sees the campus.</p>
        <p>Private campus in Skye Canyon, Northwest Las Vegas (89149).</p>
        <p>For privacy, we'll share the exact campus address when we schedule your tour.</p>
        <h2>Request a tour</h2>
        <form>
          <p>
            <label for="tour-parent-name">Your name (required)</label><br />
            <input id="tour-parent-name" name="parentName" type="text" autocomplete="name" required />
          </p>
          <p>
            <label for="tour-phone">Phone (required)</label><br />
            <input id="tour-phone" name="phone" type="tel" autocomplete="tel" required />
          </p>
          <p>
            <label for="tour-email">Email (required)</label><br />
            <input id="tour-email" name="email" type="email" autocomplete="email" required />
          </p>
          <p>
            <label for="tour-child-count">How many children do you want to enroll? (required)</label><br />
            <select id="tour-child-count" name="childCount" required>
              <option value="">Choose one</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
              <option value="6+">6+</option>
            </select>
          </p>
          <p>
            <label for="tour-child-ages">Child ages or grades (optional)</label><br />
            <input id="tour-child-ages" name="childAges" type="text" />
          </p>
          <fieldset>
            <legend>Program interest (optional)</legend>
            <label><input type="radio" name="programInterest" value="Part-time" /> Part-time</label>
            <label><input type="radio" name="programInterest" value="Full-time" /> Full-time</label>
            <label><input type="radio" name="programInterest" value="Drop-in" /> Drop-in</label>
            <label><input type="radio" name="programInterest" value="Not sure" /> Not sure</label>
          </fieldset>
          <p>
            <label for="tour-preferred-times">Preferred days or times (optional)</label><br />
            <input id="tour-preferred-times" name="preferredTimes" type="text" />
          </p>
          <p>
            <label for="tour-heard-about">How did you hear about us? (optional)</label><br />
            <input id="tour-heard-about" name="heardAbout" type="text" />
          </p>
          <p>
            <label for="tour-message">Message (optional)</label><br />
            <textarea id="tour-message" name="message" rows="5"></textarea>
          </p>
          <p>We'll only use this to contact you about your tour.</p>
          <p>We do not sell any information. We use it only to contact you about what you request in that moment. <a href="/privacy">Privacy</a></p>
          <p><button type="submit">Send tour request</button></p>
        </form>
        <p>Call or text Hannah at <a href="tel:7605340671">(760) 534-0671</a> or email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
        <p><a href="/">Back to the homepage</a> · <a href="/registration">Registration</a></p>
      </div>
    </main>
`.trim();

const ENROLLMENT_FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLSfz0zCi_IRXouepiK9PAX8CzCqHXcbxzq6nmYY4VyfePsVBnw/viewform';

const TAX_SENTENCE =
  'Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.';

const CONTRIBUTION_SENTENCE =
  'Every family contributes in approved ways, either with time, resources (snacks, supplies, etc.), or a financial contribution.';

const pageNav = `
        <p>
          <a href="/">Home</a> ·
          <a href="/schedule">Schedule &amp; Contribution</a> ·
          <a href="/registration">Registration</a> ·
          <a href="/tour">Book a tour</a> ·
          <a href="/teach">Teach with us</a> ·
          <a href="/faq">FAQ</a>
        </p>
`.trim();

const scheduleTable = `
        <table>
          <caption>Schedule &amp; Contribution</caption>
          <thead>
            <tr>
              <th></th>
              <th>Part-time</th>
              <th>Full-time</th>
              <th>Drop-in</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Schedule</th>
              <td>Mon–Thu, 9:00–1:00</td>
              <td>Mon–Fri, 8:00–4:00</td>
              <td>When full-time or part-time is not the fit</td>
            </tr>
            <tr>
              <th>Donation</th>
              <td>$750 per child/month</td>
              <td>$1,100 per child/month</td>
              <td>Hourly suggested donation</td>
            </tr>
            <tr>
              <th>Contribution</th>
              <td>${CONTRIBUTION_SENTENCE}</td>
              <td>${CONTRIBUTION_SENTENCE}</td>
              <td>${CONTRIBUTION_SENTENCE}</td>
            </tr>
            <tr>
              <th>Best for</th>
              <td>Core learning and family afternoons</td>
              <td>Extended day / working families</td>
              <td>Occasional visits, arranged ahead of time</td>
            </tr>
          </tbody>
        </table>
`.trim();

const wrapPage = (id, inner) => `
    <main id="main-content" class="landing-static" data-prerendered="${id}">
      <div class="main-container">
        <p>Montessori Skye View</p>
        ${inner}
        ${pageNav}
      </div>
    </main>
`.trim();

const scheduleBody = wrapPage(
  'schedule',
  `
        <h1>Schedule &amp; Contribution</h1>
        <p>Preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade.</p>
        ${scheduleTable}
        <p><strong>Need different hours?</strong> We have flexible options for parents who need other accommodations. We'll walk through that on a tour and see what works for your family.</p>
        <p>Worked examples, before any discount: one part-time child $750; one full-time child $1,100; two part-time $1,500; two full-time $2,200; one full-time and one part-time $1,850.</p>
        <p>Questions about membership, sibling/military discounts, lunch, or contribution details? We'll walk through them on a tour.</p>
        <p>Drop-in visits are for families who are not choosing a full-time or part-time schedule. The suggested donation is hourly. We'll share the current amount on a tour.</p>
        <p>${TAX_SENTENCE}</p>
        <p><a href="/schedule/part-time">Part-time</a> · <a href="/schedule/full-time">Full-time</a></p>
        <p>A tour is the next step for a family. Homeschool moms can sign up to teach and bring their kids. Teaching time counts toward the family contribution.</p>
  `
);

const fullTimeBody = wrapPage(
  'schedule-full-time',
  `
        <h1>Full-time</h1>
        <p>Mon–Fri, 8:00–4:00. $1,100 per child/month. Extended day / working families.</p>
        ${scheduleTable}
        <p>${TAX_SENTENCE}</p>
        <p><a href="/schedule">Schedule &amp; Contribution</a></p>
  `
);

const partTimeBody = wrapPage(
  'schedule-part-time',
  `
        <h1>Part-time</h1>
        <p>Mon–Thu, 9:00–1:00. $750 per child/month. Core learning and family afternoons.</p>
        ${scheduleTable}
        <p>${TAX_SENTENCE}</p>
        <p><a href="/schedule">Schedule &amp; Contribution</a></p>
  `
);

const registrationBody = wrapPage(
  'registration',
  `
        <h1>Registration</h1>
        <p>Book a tour to see the campus. The enrollment form is a separate step.</p>
        <p><a href="/tour">Book a tour</a></p>
        <h2>Montessori Skye View enrollment</h2>
        <p>Openings for preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade.</p>
        <p>Age bands: Preschool, Kindergarten, Lower Elementary, Upper Elementary, Middle School</p>
        <h2>Schedules</h2>
        <ul>
          <li>Part-time: Mon–Thu, 9:00–1:00. $750 per child/month.</li>
          <li>Full-time: Mon–Fri, 8:00–4:00. $1,100 per child/month.</li>
          <li>Drop-in: When full-time or part-time is not the fit. Hourly suggested donation.</li>
        </ul>
        <p>The enrollment form opens in Google Forms and requires a Google sign-in.</p>
        <p>Enrollment form: <a href="${ENROLLMENT_FORM}">${ENROLLMENT_FORM}</a></p>
        <p>We do not sell any information. We use it only to contact you about what you request in that moment. <a href="/privacy">Privacy</a></p>
        <h2>How families join</h2>
        <p>Tell us about your family, then book a tour. We'll walk through the suggested donation and family contribution with you.</p>
        <h2>Ready to visit?</h2>
        <p>Families can join midyear. A tour is the next step.</p>
        <h2>Notice of Nondiscriminatory Policy as to Students</h2>
        <p>Montessori Skye View admits students of any race, color, national origin, and ethnic origin to all the rights, privileges, programs, and activities generally accorded or made available to students at the school.</p>
        <p>Montessori Skye View does not discriminate on the basis of race, color, national origin, or ethnic origin in the administration of its educational policies, admission policies, scholarship and loan programs, athletic programs, and other school-administered programs.</p>
        <p><a href="/enrollments">Enrollment form</a> · <a href="/schedule">Schedule &amp; Contribution</a></p>
  `
);

const enrollmentsBody = wrapPage(
  'enrollments',
  `
        <h1>Enrollment</h1>
        <p>The enrollment form is a separate step from booking a tour.</p>
        <p>Book a tour to see the campus. The enrollment form is a separate step.</p>
        <p><a href="/tour">Book a tour</a></p>
        <h2>Enrollment form</h2>
        <p>Montessori Skye View enrollment</p>
        <p>Open. The enrollment form opens in Google Forms and requires a Google sign-in.</p>
        <p>Enrollment form: <a href="${ENROLLMENT_FORM}">${ENROLLMENT_FORM}</a></p>
        <p>We do not sell any information. We use it only to contact you about what you request in that moment. <a href="/privacy">Privacy</a></p>
        <h2>Questions?</h2>
        <p>Contact us about the suggested donation, the family contribution, or how a program fits your child.</p>
        <p><a href="/registration">Registration</a></p>
  `
);

const teachBody = wrapPage(
  'teach',
  `
        <h1>Teach with us, mama — bring your kids.</h1>
        <p>Substitute rotation. We coordinate the schedule. Curriculum is provided, or your own with director approval.</p>
        <p>Flexible half-hour (30-minute) blocks.</p>
        <p>Substitute moms enroll their own children too — part-time enrollment is fine — so your kids learn alongside the children you teach.</p>
        <p>Preferred professional or homeschool teaching experience.</p>
        <p>Teaching time counts toward the family contribution. Paid or drop-off opportunities are possibilities depending on experience and contribution.</p>
        <p>Tell us you're interested and we'll reply within 48 hours to schedule a short screening chat. Already screened? We'll reach out within 24 hours.</p>
        <h2>Who it is for</h2>
        <p>Teach with us, mama. Bring your kids. Substitute moms enroll their own children too. Part-time enrollment is fine, so your kids learn alongside the children you teach.</p>
        <h2>How to sign up</h2>
        <p>Send a request with your name, phone, email, teaching experience, the ages you would teach, and when you are available. We reply within 48 hours to schedule a short screening chat. Already screened? We reach out within 24 hours.</p>
        <p>Ages you can offer to teach: preschool-aged, kindergarten, lower elementary, upper elementary, and middle school.</p>
        <h2>How we vet substitute teachers.</h2>
        <p>Every first-time volunteer starts with a short screening chat with Hannah, our Director. Your first few classes are supervised, so you are never thrown in alone — and neither are our kids. Volunteers who have homeschooled their own children are vetted through screening and supervised classes; a background check is required for everyone else. We reply within 48 hours, and within 24 hours when a next-day teaching need comes up for already-screened volunteers.</p>
        <p><a href="/schedule">Schedule &amp; Contribution</a> · <a href="/registration">Registration</a></p>
  `
);

const faqBody = wrapPage(
  'faq',
  `
        <h1>Frequently asked questions</h1>
        <p>Answers for families considering the co-op, and for moms who want to teach. A tour is the next step for a family. Teach with us is the next step for a volunteer.</p>
        <h2>Who is this for?</h2>
        <p>Families who homeschool in Nevada. We welcome preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade. A tour is the next step.</p>
        <h2>Are you a private school?</h2>
        <p>We are a homeschool group in Las Vegas and a homeschool group in North Las Vegas. Families comparing private schools in Las Vegas come for Montessori education on a private campus in Skye Canyon. Children are homeschooled in Nevada.</p>
        <h2>Who teaches my child, and how are they vetted?</h2>
        <p>Substitute teachers are mostly homeschool moms from our own community, and Hannah screens every new volunteer. The first few classes are supervised. A background check is required unless the volunteer has homeschooled her own children, in which case screening plus supervised classes is our vetting path. Questions? We'll walk you through it on a tour.</p>
        <h2>What does a family contribute?</h2>
        <p>${CONTRIBUTION_SENTENCE}</p>
        <p>Worked examples, before any discount: one part-time child $750; one full-time child $1,100; two part-time $1,500; two full-time $2,200; one full-time and one part-time $1,850.</p>
        <h2>What are the schedules?</h2>
        <p>Part-time is Monday through Thursday, 9:00–1:00, $750 per child/month. Full-time is Monday through Friday, 8:00–4:00, $1,100 per child/month. Drop-in visits are for families who are not choosing one of those schedules. The suggested donation is hourly, and we'll share the current amount on a tour.</p>
        <p>Details are on the <a href="/schedule">schedule and contribution</a> page.</p>
        <h2>Can hours be different?</h2>
        <p>Yes. Beyond part-time (Mon–Thu, 9:00–1:00), full-time (Mon–Fri, 8:00–4:00), and drop-in, we offer flexible hours for parents who need other accommodations. We'll walk through what your family needs on a tour.</p>
        <h2>Where are you?</h2>
        <p>Private campus in Skye Canyon, Northwest Las Vegas (89149). For privacy, we'll share the exact campus address when we schedule your tour.</p>
        <h2>Are contributions tax-deductible?</h2>
        <p>${TAX_SENTENCE}</p>
  `
);

const donationsBody = wrapPage(
  'donations',
  `
        <h1>Family contribution</h1>
        <p>${CONTRIBUTION_SENTENCE}</p>
        <p>Suggested donations and the family contribution are listed on Schedule &amp; Contribution.</p>
        <p>${TAX_SENTENCE}</p>
        <p><a href="/schedule">View Schedule &amp; Contribution</a></p>
        <h2>Teaching counts toward the contribution</h2>
        <p>Teaching time counts toward the family contribution. Homeschool moms can sign up to teach and bring their kids.</p>
  `
);

const privacyBody = wrapPage(
  'privacy',
  `
        <h1>Privacy</h1>
        <p>We do not sell any information.</p>
        <p>We use information only to contact the person who sent it, and only about what they requested in that moment.</p>
        <p>A tour request is used to reach you about that tour. A teaching note is used to reach you about teaching. A question is used to answer that question.</p>
        <p>We do not use it for a different purpose, and we do not sell, rent, or trade it.</p>
        <p>The site uses Google Analytics to understand which pages families use and how they found the co-op, and advertising cookies stay off until accepted.</p>
        <p>To ask about information you already sent, call, text, or email us. Call or text <a href="tel:7605340671">(760) 534-0671</a> or email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
  `
);

const parentsBody = wrapPage(
  'parents',
  `
        <h1>Cooperative Member Resources</h1>
        <p>Important documents, forms, and tools for cooperative members.</p>
        <h2>Forms</h2>
        <ul>
          <li><a href="https://forms.gle/yoiNwXYbUbm76R5V9">Parent Contribution Form</a></li>
          <li><a href="https://forms.gle/ffVZTu7zwUq5uwqn6">Medical Release Form</a></li>
          <li><a href="https://forms.gle/AZMdY2XUUtUUnUQ79">Monthly Member Feedback Form</a></li>
          <li><a href="https://forms.gle/yLLCxgSSZxHSJHKj6">Student Withdrawal Form</a></li>
          <li><a href="https://forms.gle/sZRJJQ3eqqydz6zv8">Concern Resolution Form</a></li>
          <li><a href="https://forms.gle/hdg4cMQkGQUdZFbA9">Student Dietary Isolation Form</a></li>
        </ul>
        <h2>Documents</h2>
        <ul>
          <li><a href="/handbook.pdf">Parent Handbook</a></li>
        </ul>
        <h2>Information</h2>
        <ul>
          <li><a href="/schedule">Cooperative Calendar</a> — schedule and contribution details</li>
          <li><a href="https://docs.google.com/document/d/1JJFfZA7JXo1tRGHWm1H7A4HeN6uyK_pPcBuv5yvxgGQ/edit?usp=sharing">Member Communication Guidelines</a></li>
        </ul>
  `
);

const outputFor = routePath => {
  if (routePath === '/') {
    return 'index.html';
  }
  return `${routePath.replace(/^\//, '')}/index.html`;
};

const landingPage = ({
  path,
  title,
  description,
  keywords,
  body,
  noscript,
  keepHeroPreload = false,
}) => ({
  path,
  output: outputFor(path),
  title,
  description,
  keywords,
  canonical: path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`,
  body,
  noscript,
  keepHeroPreload,
});

const LANDING_PAGES = [
  landingPage({
    path: '/',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    keywords: HOME_KEYWORDS,
    body: homeBody,
    noscript:
      'Montessori Skye View is a homeschool cooperative in Northwest Las Vegas. <a href="/tour">Book a tour</a> or call (760) 534-0671.',
    keepHeroPreload: true,
  }),
  landingPage({
    path: '/tour',
    title: TOUR_TITLE,
    description: TOUR_DESCRIPTION,
    keywords: TOUR_KEYWORDS,
    body: tourBody,
    noscript:
      'Book a tour of Montessori Skye View. Call or text (760) 534-0671 or email nwlvmontessori@gmail.com.',
  }),
  landingPage({
    path: '/schedule',
    title: 'Schedule & Contribution | Montessori Skye View',
    description:
      'Part-time, full-time, and drop-in visits for preschool-aged through 8th grade. Suggested donations and the family contribution.',
    keywords:
      'Montessori Skye View schedule, family contribution, homeschool co-op Las Vegas, preschool through 8th grade',
    body: scheduleBody,
    noscript:
      'Schedule and suggested donations for Montessori Skye View. <a href="/schedule">Open the schedule</a> or <a href="/tour">book a tour</a>.',
  }),
  landingPage({
    path: '/schedule/full-time',
    title: 'Full-Time Co-op Program | 8AM-4PM Daily | Montessori Skye View',
    description:
      'Give your child the complete Montessori co-op experience with our full-time program. Extended hours 8AM-4PM with enriched curriculum and outdoor learning.',
    keywords:
      'full-time Montessori co-op Las Vegas, 8AM-4PM cooperative program, working parents Montessori co-op',
    body: fullTimeBody,
    noscript:
      'Full-time schedule at Montessori Skye View. <a href="/schedule">See schedule and contribution</a>.',
  }),
  landingPage({
    path: '/schedule/part-time',
    title: 'Part-Time Co-op Program | 9AM-1PM Daily | Montessori Skye View',
    description:
      'Join our part-time Montessori co-op program. Core learning hours 9AM-1PM with focused academics, outdoor activities, and family balance.',
    keywords:
      'part-time Montessori co-op Las Vegas, 9AM-1PM cooperative program, flexible homeschool co-op schedule',
    body: partTimeBody,
    noscript:
      'Part-time schedule at Montessori Skye View. <a href="/schedule">See schedule and contribution</a>.',
  }),
  landingPage({
    path: '/registration',
    title: 'Co-op Membership & Registration | Montessori Skye View',
    description:
      'Registration for preschool-aged through 8th grade. Families can join midyear. Book a tour to see the campus.',
    keywords:
      'Montessori co-op registration Las Vegas, parent cooperative membership, homeschool co-op enrollment, Las Vegas Montessori co-op',
    body: registrationBody,
    noscript:
      'Registration for Montessori Skye View. <a href="/tour">Book a tour</a> or open the <a href="/registration">registration page</a>.',
  }),
  landingPage({
    path: '/enrollments',
    title: 'Enrollment | Montessori Skye View',
    description:
      'The enrollment form is a separate step from booking a tour. Families can join midyear.',
    keywords:
      'Montessori Skye View enrollment, homeschool co-op enrollment Las Vegas',
    body: enrollmentsBody,
    noscript:
      'Enrollment for Montessori Skye View. <a href="/registration">Registration</a> or <a href="/tour">book a tour</a>.',
  }),
  landingPage({
    path: '/teach',
    title: 'Teach with the co-op | Montessori Skye View Community Hub',
    description:
      'Sign up for preschool, elementary, kindergarten, or structured free time. Half-hour blocks from 9:00 to 4:00, with family contribution hours.',
    keywords:
      'teach Montessori co-op Las Vegas, parent volunteer hours, kindergarten signup, structured free time',
    body: teachBody,
    noscript:
      'Teach with Montessori Skye View. <a href="/teach">Open the teaching page</a>.',
  }),
  landingPage({
    path: '/faq',
    title: 'Homeschool Group in Las Vegas | Montessori Skye View',
    description:
      'A homeschool group in Las Vegas and North Las Vegas. Answers on contribution, schedules, and how this cooperative compares with private schools.',
    keywords:
      'homeschool group Las Vegas, homeschool group North Las Vegas, private schools Las Vegas, Montessori Skye View FAQ',
    body: faqBody,
    noscript:
      'FAQ for Montessori Skye View. <a href="/faq">Read the answers</a> or <a href="/schedule">see the schedule</a>.',
  }),
  landingPage({
    path: '/donations',
    title: 'Family contribution | Montessori Skye View',
    description:
      'Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible.',
    keywords:
      'Montessori Skye View family contribution, suggested donation, homeschool co-op Las Vegas',
    body: donationsBody,
    noscript:
      'Family contribution at Montessori Skye View. <a href="/schedule">See suggested donations</a>.',
  }),
  landingPage({
    path: '/privacy',
    title: 'Privacy | Montessori Skye View',
    description:
      'We do not sell any information. We use it only to contact you about what you request in that moment.',
    keywords:
      'Montessori Skye View privacy, homeschool co-op privacy, family information',
    body: privacyBody,
    noscript:
      'Privacy at Montessori Skye View. We do not sell any information.',
  }),
  landingPage({
    path: '/parents',
    title: 'Parent Resources | Montessori Skye View',
    description:
      'Access important documents, forms, and resources for co-op member families. Handbooks, agreements, and communication guidelines.',
    keywords:
      'parent resources, Montessori co-op documents, membership forms, parent handbook, Las Vegas cooperative resources',
    body: parentsBody,
    noscript:
      'Parent resources for Montessori Skye View. <a href="/handbook.pdf">Parent handbook</a> and <a href="/schedule">schedule</a>.',
  }),
];

module.exports = {
  SITE_ORIGIN,
  LANDING_PAGES,
  HOME_TITLE,
  HOME_DESCRIPTION,
  TOUR_TITLE,
  TOUR_DESCRIPTION,
  ENROLLMENT_FORM,
  landingPage,
  wrapPage,
  pageNav,
};
