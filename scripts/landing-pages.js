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
        <p><a href="/tour">Book a tour</a> · <a href="/teach">Teach with us</a></p>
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
        <p><a href="${ENROLLMENT_FORM}">Enrollment form</a></p>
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
        <h2>Tell us you are interested</h2>
        <form>
          <p>
            <label for="teach-name">Your name</label><br />
            <input id="teach-name" name="name" type="text" autocomplete="name" required />
          </p>
          <p>
            <label for="teach-phone">Phone</label><br />
            <input id="teach-phone" name="phone" type="tel" autocomplete="tel" required />
          </p>
          <p>
            <label for="teach-email">Email</label><br />
            <input id="teach-email" name="email" type="email" autocomplete="email" required />
          </p>
          <p>
            <label for="teach-experience">Teaching experience</label><br />
            <textarea id="teach-experience" name="experience" rows="4" required></textarea>
          </p>
          <fieldset>
            <legend>Ages you would teach</legend>
            <label><input type="checkbox" name="ages" value="preschool" /> Preschool-aged</label>
            <label><input type="checkbox" name="ages" value="kindergarten" /> Kindergarten</label>
            <label><input type="checkbox" name="ages" value="lower-elementary" /> Lower elementary</label>
            <label><input type="checkbox" name="ages" value="upper-elementary" /> Upper elementary</label>
            <label><input type="checkbox" name="ages" value="middle-school" /> Middle school</label>
          </fieldset>
          <p>
            <label for="teach-availability">When you are available</label><br />
            <textarea id="teach-availability" name="availability" rows="4" required></textarea>
          </p>
          <p>We do not sell any information. We use it only to contact you about what you request in that moment. <a href="/privacy">Privacy</a></p>
          <p><button type="submit">Send request</button></p>
        </form>
        <h2>Already screened?</h2>
        <p>Half-hour blocks for people already screened. An empty block is not confirmed when you select it. If we have not screened you, your request will be denied.</p>
        <p>Half-hour blocks run from 9:00 to 4:00. Choose up to 8 half hours. An empty block is not confirmed when you select it. The director approves or denies the request.</p>
        <p>You can use the hub curriculum or bring a preapproved lesson.</p>
        <p><a href="/teach/record">Contribution hours</a></p>
        <p>Call or text Hannah at <a href="tel:7605340671">(760) 534-0671</a> or email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
        <p><a href="/schedule">Schedule &amp; Contribution</a> · <a href="/registration">Registration</a> · <a href="/tour">Book a tour</a></p>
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
        <p>Questions about membership, sibling/military discounts, lunch, or contribution details? We'll walk through them on a tour.</p>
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

const locationBody = wrapPage(
  'location',
  `
        <h1>Montessori school in Skye Canyon</h1>
        <p>Montessori Skye View is a homeschool cooperative in Northwest Las Vegas and a homeschool group in North Las Vegas. Private campus in Skye Canyon, Northwest Las Vegas (89149).</p>
        <p>For privacy, we'll share the exact campus address when we schedule your tour.</p>
        <p><a href="/tour">Book a tour</a></p>
  `
);

const philosophyBody = wrapPage(
  'philosophy',
  `
        <h1>Montessori education in Las Vegas</h1>
        <p>This is alternative education in Las Vegas: a cooperative where children, parents, and educators share the work.</p>
        <h2>Our Cooperative Philosophy</h2>
        <p>Every child is a unique and capable learner who thrives in a collaborative community. Children, parents, and educators work together so children can explore at their own pace, develop independence, and master new skills.</p>
        <h2>The Cooperative Difference</h2>
        <p>Families take part in hands-on learning, practical life skills, peace education, and shared governance. Preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade.</p>
        <p><a href="/tour">Book a tour</a> · <a href="/schedule">Schedule &amp; Contribution</a></p>
  `
);

const contactBody = wrapPage(
  'contact',
  `
        <h1>Contact</h1>
        <p>Hannah Olsen, Director.</p>
        <p>Private campus in Skye Canyon, Northwest Las Vegas (89149).</p>
        <p>The exact campus address is shared privately when a tour is scheduled.</p>
        <p>For privacy, we'll share the exact campus address when we schedule your tour.</p>
        <p>Call or text <a href="tel:7605340671">(760) 534-0671</a> or email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
        <p><a href="/tour">Book a tour</a></p>
  `
);

const teachersBody = wrapPage(
  'teachers',
  `
        <h1>Meet our teachers</h1>
        <p>Hannah Olsen is Director and a mother of four.</p>
        <h2>Who is with your children?</h2>
        <p>Hannah Olsen, our Director and a mother of four, screens every volunteer teacher personally. New volunteers teach their first few classes supervised.</p>
        <h2>Mrs. Hannah</h2>
        <p><img src="/images/teachers/hannah.webp" alt="Mrs. Hannah photo" width="120" height="120" /></p>
        <p>Director</p>
        <ul>
          <li>Certifications</li>
        </ul>
        <p>Born and raised in Palm Springs, California, I was fortunate to attend school in Santa Barbara, where I played on the tennis team, and later completed my degree in Marriage and Family Studies in Rexburg, Idaho, where I also met my husband, Gavin. I went on to earn three teaching certificates in Relationship Education as well as Toddler Years Education.</p>
        <p>After working with couples and parents, I realized my true passion was leaning more toward teaching children. I began by teaching my oldest son’s preschool class, and that’s where I fell in love with child-centered education and hands-on learning.</p>
        <p>Over the years, I taught in Utah, Arkansas, and Las Vegas for a combined six years and discovered just how great the need is for quality education and childcare everywhere—especially as a mother of four myself. From that passion, Skye View was born!</p>
        <p>We opened in the fall of 2024, and we are so grateful for our students, families, and all of their support!</p>
        <h2>Ms. Kimi</h2>
        <p><img src="/images/teachers/kimi.webp" alt="Ms. Kimi photo" width="120" height="120" /></p>
        <p>Teacher</p>
        <ul>
          <li>First aid training</li>
        </ul>
        <p>Ms. Kimi is a dedicated educator with a passion for helping children learn and grow. She brings a wealth of experience and a caring approach to every student she teaches. [self description to be added soon!]</p>
        <h2>Ms. Verna</h2>
        <p><img src="/images/teachers/verna.webp" alt="Ms. Verna photo" width="120" height="120" /></p>
        <p>Teacher</p>
        <ul>
          <li>5+ years as a professional educator</li>
        </ul>
        <p>Ms. Verna is a skilled teacher who loves to inspire young minds. She has a talent for making learning fun and engaging, and she is committed to the success of each child in her care. [self description to be added soon!]</p>
        <h2>The cooperative difference</h2>
        <p>Our teachers emphasize hands-on learning, self-directed activity, and collaborative play. They create prepared environments where children develop independence, critical thinking skills, and a lifelong love of learning.</p>
        <h2>Want to learn more?</h2>
        <p>We'd love to introduce you to our team in person. Schedule a visit to see our teachers in action and learn more about our approach to education.</p>
        <h2>Teach with us</h2>
        <p>Teach with us, mama — bring your kids. Teaching time counts toward the family contribution. A tour is how a family sees the campus.</p>
        <p><a href="/teach">Teach with us</a> · <a href="/tour">Book a tour</a></p>
  `
);

const parentInvolvementBody = wrapPage(
  'parent-involvement',
  `
        <h1>Parent involvement opportunities</h1>
        <p>As a parent cooperative, we thrive on the active participation of our families. Every parent contributes to creating an exceptional learning environment for all children.</p>
        <p>Each family commits to 20 hours of volunteer work per semester. Teaching is the main way moms join the campus day.</p>
        <p>${CONTRIBUTION_SENTENCE}</p>
        <p><a href="/teach">Teach with us</a> · <a href="/schedule">Schedule &amp; Contribution</a></p>
  `
);

const farmAnimalTimeBody = wrapPage(
  'farm-animal-time',
  `
        <h1>Farm Animal Time</h1>
        <p>Hands-on time with farm animals as part of campus life.</p>
        <p><a href="/tour">Book a tour</a></p>
  `
);

const giveawayBody = wrapPage(
  'giveaway',
  `
        <h1>Community Giveaway</h1>
        <p>A community sharing program through Skye View; ask us for current details.</p>
        <p>Call or text <a href="tel:7605340671">(760) 534-0671</a> or email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
  `
);

const reviewBody = wrapPage(
  'review',
  `
        <h1>Share your experience</h1>
        <p>We value your feedback. Your review helps other families discover cooperative education in Las Vegas.</p>
        <p><a href="https://docs.google.com/forms/d/e/1FAIpQLSejkM6MFDbpgpMmvVobw3bYoNNKLIRh0sBFqSjkD9DUsSQMqg/viewform">Open the review form</a></p>
  `
);

const accessibilityBody = wrapPage(
  'accessibility',
  `
        <h1>Accessibility Statement</h1>
        <p>Montessori Skye View is committed to ensuring digital accessibility for people with disabilities.</p>
        <p>If you need help using this site, call or text <a href="tel:7605340671">(760) 534-0671</a> or email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
  `
);

const nonDiscriminationBody = wrapPage(
  'non-discrimination-policy',
  `
        <h1>Notice of Nondiscriminatory Policy as to Students</h1>
        <p>Montessori Skye View admits students of any race, color, national origin, and ethnic origin to all the rights, privileges, programs, and activities generally accorded or made available to students at the school.</p>
        <p>Montessori Skye View does not discriminate on the basis of race, color, national origin, or ethnic origin in the administration of its educational policies, admission policies, scholarship and loan programs, athletic programs, and other school-administered programs.</p>
  `
);

const familyBusinessPartnersBody = wrapPage(
  'family-business-partners',
  `
        <h1>Support the Families Who Support Our Montessori Community</h1>
        <p>Recognition of family-owned businesses and community partners who help strengthen our cooperative.</p>
        <p>${TAX_SENTENCE}</p>
        <p>Interested in supporting Montessori Skye View? Email <a href="mailto:nwlvmontessori@gmail.com">nwlvmontessori@gmail.com</a>.</p>
  `
);

const teachRecordBody = wrapPage(
  'teach-record',
  `
        <h1>Contribution hours</h1>
        <p>Family contribution hours for teaching signups at the Skye View cooperative.</p>
        <p><a href="/teach">Teach with us</a></p>
  `
);

const privatePageBody = (id, heading, detail) =>
  wrapPage(
    id,
    `
        <h1>${heading}</h1>
        <p>${detail}</p>
        <p><a href="/">Back to the homepage</a></p>
  `
  );

const notFoundBody = wrapPage(
  'not-found',
  `
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <p><a href="/">Go Home</a> · <a href="/contact">Contact Us</a></p>
  `
);

const outputFor = routePath => {
  if (routePath === '/') {
    return 'index.html';
  }
  // File paths avoid Netlify pretty-URL 301s from /schedule to /schedule/.
  return `${routePath.replace(/^\//, '')}.html`;
};

const landingPage = ({
  path,
  title,
  description,
  keywords,
  body,
  noscript,
  keepHeroPreload = false,
  robots = 'index, follow',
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
  robots,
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
      'Teach with Montessori Skye View. Send a screening request, or call (760) 534-0671. <a href="/teach">Open the teaching page</a>.',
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
  landingPage({
    path: '/location',
    title: 'Montessori School in Skye Canyon | Northwest Las Vegas',
    description:
      'Homeschool cooperative in Northwest Las Vegas and a homeschool group in North Las Vegas. Private campus in Skye Canyon (89149). The address is shared when we schedule your tour.',
    keywords:
      'Montessori school Skye Canyon, homeschool cooperative Northwest Las Vegas, homeschool group North Las Vegas, Skye Canyon 89149',
    body: locationBody,
    noscript:
      'Montessori Skye View campus area. <a href="/tour">Book a tour</a> to receive the address.',
  }),
  landingPage({
    path: '/philosophy',
    title: 'Montessori Education in Las Vegas | Skye View',
    description:
      'Alternative education in Las Vegas through a Montessori homeschool cooperative in Skye Canyon. Preschool-aged through 8th grade, with families in the work.',
    keywords:
      'Montessori education Las Vegas, alternative education Las Vegas, Montessori cooperative philosophy, Skye Canyon',
    body: philosophyBody,
    noscript:
      'Montessori education in Las Vegas at Skye View. <a href="/philosophy">Read the philosophy</a>.',
  }),
  landingPage({
    path: '/contact',
    title: 'Contact Hannah Olsen | Montessori Skye View',
    description:
      'Hannah Olsen, Director. Skye Canyon, Northwest Las Vegas (89149). The exact campus address is shared privately when a tour is scheduled.',
    keywords:
      'contact Montessori Skye View, Hannah Olsen, Skye Canyon homeschool co-op',
    body: contactBody,
    noscript:
      'Contact Montessori Skye View. Call or text (760) 534-0671 or email nwlvmontessori@gmail.com.',
  }),
  landingPage({
    path: '/teachers',
    title: 'Meet Our Teachers | Montessori Skye View',
    description:
      'Hannah Olsen is Director and a mother of four. Families meet the guides on campus during a tour.',
    keywords:
      'Montessori Skye View teachers, Hannah Olsen, homeschool co-op guides Las Vegas',
    body: teachersBody,
    noscript:
      'Meet Mrs. Hannah, Ms. Kimi, and Ms. Verna at Montessori Skye View. <a href="/teachers">Read the teacher bios</a> or <a href="/tour">book a tour</a>.',
  }),
  landingPage({
    path: '/parent-involvement',
    title: 'Parent Involvement | Montessori Skye View',
    description:
      'As a parent cooperative, families contribute time and skills. Teaching is the main way moms join the campus day.',
    keywords:
      'parent involvement Montessori co-op, family contribution hours, homeschool cooperative Las Vegas',
    body: parentInvolvementBody,
    noscript:
      'Parent involvement at Montessori Skye View. <a href="/teach">Teach with us</a>.',
  }),
  landingPage({
    path: '/farm-animal-time',
    title: 'Farm Animal Time | Montessori Skye View',
    description: 'Hands-on time with farm animals as part of campus life.',
    keywords: 'Farm Animal Time, Montessori Skye View',
    body: farmAnimalTimeBody,
    noscript: 'Farm Animal Time at Montessori Skye View.',
  }),
  landingPage({
    path: '/giveaway',
    title: 'Community Giveaway | Montessori Skye View',
    description:
      'A community sharing program through Skye View. Ask us for current details.',
    keywords: 'Community Giveaway, Montessori Skye View',
    body: giveawayBody,
    noscript: 'Community Giveaway through Montessori Skye View.',
  }),
  landingPage({
    path: '/review',
    title: 'Share Your Experience | Montessori Skye View',
    description:
      'Share your experience with our homeschool co-op and parent cooperative. Your feedback helps other Las Vegas families.',
    keywords:
      'homeschool co-op reviews Las Vegas, Montessori Skye View feedback, parent cooperative testimonials',
    body: reviewBody,
    noscript: 'Share your experience with Montessori Skye View.',
  }),
  landingPage({
    path: '/accessibility',
    title: 'Accessibility Statement | Montessori Skye View',
    description:
      'Our commitment to accessibility and inclusive design. Learn about our efforts to make our website accessible to all users.',
    keywords:
      'accessibility, inclusive design, WCAG compliance, homeschool co-op accessibility, Las Vegas Montessori accessibility',
    body: accessibilityBody,
    noscript: 'Accessibility statement for Montessori Skye View.',
  }),
  landingPage({
    path: '/non-discrimination-policy',
    title:
      'Notice of Nondiscriminatory Policy as to Students | Montessori Skye View',
    description:
      'Read Montessori Skye View notice of nondiscriminatory policy as to students, including race, color, national origin, and ethnic origin protections.',
    keywords:
      'nondiscrimination policy, IRS private school notice, Montessori equal opportunity admissions, race color national ethnic origin policy',
    body: nonDiscriminationBody,
    noscript: 'Nondiscrimination policy for Montessori Skye View.',
  }),
  landingPage({
    path: '/family-business-partners',
    title: 'Support Montessori Skye View',
    description:
      'Montessori Skye View is a nonprofit organization with 501(c)(3) determination pending; contributions are not currently represented as tax-deductible. Interested in supporting Montessori Skye View? Email us at nwlvmontessori@gmail.com.',
    keywords: 'support Montessori Skye View, family contribution',
    body: familyBusinessPartnersBody,
    noscript: 'Support Montessori Skye View.',
  }),
  landingPage({
    path: '/teach/record',
    title: 'Contribution hours | Montessori Skye View Community Hub',
    description:
      'Family contribution hours for teaching signups at the Skye View cooperative.',
    keywords:
      'co-op contribution hours, teaching signup hours, parent volunteer hours',
    body: teachRecordBody,
    noscript: 'Contribution hours for Montessori Skye View teaching signups.',
  }),
  landingPage({
    path: '/chess',
    title: 'Openings practice',
    description: 'Private practice page.',
    keywords: '',
    body: privatePageBody(
      'chess',
      'Openings practice',
      'Private practice page.'
    ),
    noscript: 'Private practice page.',
    robots: 'noindex, nofollow',
  }),
  landingPage({
    path: '/teach/review',
    title: 'Review teaching requests',
    description: 'Director review for teaching signups.',
    keywords: '',
    body: privatePageBody(
      'teach-review',
      'Review teaching requests',
      'Director review for teaching signups.'
    ),
    noscript: 'Director review for teaching signups.',
    robots: 'noindex, nofollow',
  }),
  landingPage({
    path: '/teach/storage',
    title: 'Signup storage',
    description: 'Signup storage usage.',
    keywords: '',
    body: privatePageBody('teach-storage', 'Signup storage', 'Signup storage usage.'),
    noscript: 'Signup storage usage.',
    robots: 'noindex, nofollow',
  }),
  landingPage({
    path: '/style-guide',
    title: 'Style guide',
    description: 'Internal catalog of website styles.',
    keywords: '',
    body: privatePageBody(
      'style-guide',
      'Style guide',
      'Internal catalog of website styles.'
    ),
    noscript: 'Internal catalog of website styles.',
    robots: 'noindex, nofollow',
  }),
  landingPage({
    path: '/staff-resources',
    title: 'Staff Resources | Montessori Skye View',
    description:
      'Confidential staff resources and materials. Access to curriculum guidelines, assessment forms, and professional development materials.',
    keywords:
      'staff resources, Montessori staff materials, curriculum guidelines, assessment forms, professional development',
    body: privatePageBody(
      'staff-resources',
      'Staff Resources',
      'Confidential staff resources and materials.'
    ),
    noscript: 'Confidential staff resources.',
    robots: 'noindex, nofollow',
  }),
];

const NOT_FOUND_PAGE = landingPage({
  path: '/404',
  title: 'Page Not Found | Montessori Skye View',
  description: "The page you're looking for doesn't exist or has been moved.",
  keywords: '',
  body: notFoundBody,
  noscript:
    'Page not found. Visit <a href="/">the homepage</a> or <a href="/tour">book a tour</a>.',
  robots: 'noindex, nofollow',
});

module.exports = {
  SITE_ORIGIN,
  LANDING_PAGES,
  NOT_FOUND_PAGE,
  HOME_TITLE,
  HOME_DESCRIPTION,
  TOUR_TITLE,
  TOUR_DESCRIPTION,
  ENROLLMENT_FORM,
  landingPage,
  wrapPage,
  pageNav,
};
