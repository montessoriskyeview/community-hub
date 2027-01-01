# Montessori Skye View Learning Center Website

## About Our Learning Center
Montessori Skye View Learning Center is a vibrant educational community serving children from ages 3 through 5th grade in Las Vegas. Our unique approach combines traditional Montessori principles with an emphasis on outdoor learning and child-led activities. As a learning center, we provide homeschool supplementation and enrichment programs rather than traditional schooling.

### Key Features
- **Child-Centered Learning**: Activities and curriculum guided by children's interests
- **Outdoor Focus**: Beautiful campus designed for nature-based learning experiences
- **Superior Staff Ratio**: Best child-to-teacher ratio in the Las Vegas area
- **Age Range**: Serving children from 3 years through 5th grade
- **Montessori Method**: Hands-on learning and individualized attention
- **Homeschool Support**: We provide documentation and support for homeschooling families

## 🚀 New Blog Infrastructure & SEO Strategy

### Blog Features
- **SEO-Optimized Blog Posts**: Built-in SEO optimization for search engine visibility
- **Responsive Design**: Beautiful, mobile-friendly blog layout
- **Search & Filter**: Advanced search and category filtering
- **Author Profiles**: Professional author information and bios
- **Social Sharing**: Easy sharing across social media platforms
- **Related Posts**: Intelligent content recommendations

### SEO Strategy
We've implemented a comprehensive SEO strategy to dominate local search rankings:

- **Local SEO Focus**: Targeting "Montessori Las Vegas" and related keywords
- **Content Authority**: Establishing expertise through valuable blog content
- **Technical SEO**: Optimized for speed, mobile, and search engines
- **Structured Data**: Rich snippets and schema markup
- **Content Calendar**: Strategic content publishing schedule

📖 **Read our complete SEO strategy**: [SEO_STRATEGY.md](./SEO_STRATEGY.md)
📝 **Blog infrastructure guide**: [BLOG_INFRASTRUCTURE.md](./BLOG_INFRASTRUCTURE.md)

## Website Development Guidelines

### Project Structure
```
learning-center/
├── src/
│   ├── components/
│   │   ├── blog/              # Blog components
│   │   │   ├── BlogPost.tsx   # Individual blog post
│   │   │   ├── BlogList.tsx   # Blog listing page
│   │   │   ├── BlogPage.tsx   # Main blog page
│   │   │   └── BlogPostPage.tsx # Individual post page
│   │   ├── shared/            # Shared components
│   │   ├── home/              # Home page components
│   │   └── animation/         # Animation components
│   ├── data/
│   │   └── blogPosts.ts       # Blog post data
│   ├── utils/
│   │   └── seo.ts             # SEO utilities
│   ├── styles/                # Global styles
│   └── assets/                # Images and media
├── public/
│   └── images/
│       ├── blog/              # Blog post images
│       └── authors/           # Author profile images
```

### Style Guide

#### Colors
Primary Colors:
- Sage Green: `#7FA86F` - Representing nature and growth
- Sky Blue: `#A4C6E5` - Representing openness and possibility
- Warm Sand: `#E6D5AC` - Representing earth and groundedness

Accent Colors:
- Sunshine Yellow: `#FFD662` - For highlights and calls-to-action
- Soft Coral: `#FF9B9B` - For warmth and energy

#### Typography
- Headers: Montserrat
- Body Text: Open Sans
- Font Sizes:
  - H1: 2.5rem
  - H2: 2rem
  - H3: 1.75rem
  - Body: 1rem
  - Small: 0.875rem

#### Design Principles
1. **Child-Friendly**: Use rounded corners, soft shadows, and playful elements
2. **Natural Elements**: Incorporate organic shapes and nature-inspired graphics
3. **Accessibility**: Ensure high contrast and readable text sizes
4. **White Space**: Maintain generous spacing for clarity and visual comfort
5. **Responsive Design**: Optimize for all device sizes

### Development Setup
1. Clone the repository
2. Use Node.js 24 (Active LTS; minimum Node 22+). If you use nvm: `nvm use`
3. Install dependencies: `npm install`
4. Run development server: `npm start`
5. Build for production: `npm run build`

### Blog Development
1. **Add New Posts**: Edit `src/data/blogPosts.ts`
2. **Customize Styling**: Modify blog components in `src/components/blog/`
3. **SEO Optimization**: Use utilities in `src/utils/seo.ts`
4. **Content Guidelines**: Follow the blog infrastructure guide

### Deployment
- Production build: `npm run build`
- Deploy to Netlify: Automatic deployment from main branch
- Preview build: `npm run build && npx serve build`

### Pre-rendering, Metadata, and the Sitemap
`npm run build` renders every public page and blog article to its own HTML file, using the same React components the browser runs. The browser then hydrates that HTML. `scripts/prerender.js` also writes `build/sitemap.xml`.

To add a public page:
1. Add its title and description to `src/i18n/seo/routes.ts`.
2. Add it to `PUBLIC_ROUTES` in `src/config/siteRoutes.ts`. Update `lastModified` there when a page's content changes.
3. Add its component to `src/routes/pages.tsx`.
4. Add its two rewrites to `netlify.toml`.
5. Put `RelatedPages` on the new page, with public paths from `src/config/siteRoutes.ts`. Example: `<RelatedPages paths={['/schedule', '/faq']} />`.
6. Link to the new page from `RelatedPages` on a page visitors already reach, unless the header or footer already links to it.

Tests fail if steps 1 to 4 do not match. `src/__tests__/crawler-links.test.tsx` fails if a public page is missing Related pages, or if no crawlable HTML link reaches it. The build fails if a page has a duplicate title, does not have exactly one `<h1>`, or points at a missing file. Blog articles need only an entry in `src/data/blogPosts.ts`; `BlogPostPage` already includes Related pages.

The first render must be the same in Node and in the browser. Read `window`, `localStorage`, and the current date in an effect, not while rendering.

## Content Guidelines
- Keep language warm and approachable
- Focus on the child's experience and growth
- Highlight outdoor and hands-on learning opportunities
- Showcase the beautiful campus and learning environments
- Emphasize the strong community aspect

## Blog Content Strategy
- **Weekly Publishing**: 2-3 blog posts per week
- **Content Categories**: Montessori Education, Parenting Resources, Outdoor Learning, Local Community
- **SEO Focus**: Target local keywords and long-tail search terms
- **Quality Standards**: Expert-level content with practical value
- **Engagement**: Encourage comments, shares, and community interaction

## SEO & Performance
- **Page Speed**: Target 95+ PageSpeed scores
- **Mobile Optimization**: Mobile-first responsive design
- **Local SEO**: Google My Business and local citations
- **Content Marketing**: Strategic blog content for organic growth
- **Technical SEO**: Structured data, meta tags, and schema markup

## Maintenance
- Regular content updates for events and news
- Seasonal photography updates
- Monthly review of contact information
- Regular security updates
- Weekly blog post publishing
- Monthly SEO performance review

## Contact
For website maintenance and updates, contact the development team at [contact information]

---

## 🎯 SEO Goals & Metrics

### 6-Month Targets
- [ ] 50+ blog posts published
- [ ] 10,000+ monthly organic visitors
- [ ] Top 3 ranking for "Montessori Las Vegas"
- [ ] 100+ quality backlinks
- [ ] 95+ PageSpeed score

### 12-Month Targets
- [ ] 100+ blog posts published
- [ ] 25,000+ monthly organic visitors
- [ ] #1 ranking for primary keywords
- [ ] 200+ quality backlinks
- [ ] 50+ customer reviews

This website is designed to establish Montessori Skye View Learning Center as the definitive authority on Montessori education in Las Vegas, driving consistent organic traffic and generating qualified leads through valuable, educational content.
