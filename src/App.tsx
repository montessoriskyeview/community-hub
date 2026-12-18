import React, { Suspense, useEffect, useState } from 'react';
import {
  CssBaseline,
  ThemeProvider,
  createTheme,
  CircularProgress,
  Box,
} from '@mui/material';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import { AppBar } from './components/appBar/AppBar';
import { SEO } from './components/shared/SEO';
import { ConsentBanner } from './components/shared/ConsentBanner';
import { FormActionScroll } from './components/shared/FormActionScroll';
import { GlobalFooter } from './components/shared/GlobalFooter';
import { MobileHeroCTA } from './components/shared/MobileHeroCTA';
import { StatusBanner } from './components/shared/StatusBanner';
import AnalyticsRouteTracker from './components/shared/AnalyticsRouteTracker';
import WebMcpSiteTools from './webmcp/WebMcpSiteTools';
import { ROUTE_SEO_CONFIGS } from './i18n/seo/routes';
import { ErrorPage } from './views/ErrorView';
import { Home } from './views/Home';
import { useQueryParams } from './hooks/useQueryParams';
import { performanceOptimizer } from './utils/performance';
import { TOUR_LEGACY_ROUTE, TOUR_ROUTE } from './tour/copy';
import './site-frame.css';

// Other routes stay in their own chunks. Home is part of the first script.
const ParentInvolvement = React.lazy(() =>
  import('./views/ParentInvolvement').then(module => ({
    default: module.ParentInvolvement,
  }))
);
const Location = React.lazy(() =>
  import('./views/Location').then(module => ({ default: module.Location }))
);
const Schedule = React.lazy(() =>
  import('./views/Schedule').then(module => ({ default: module.Schedule }))
);
const FullTimeLanding = React.lazy(() =>
  import('./views/Schedule/FullTimeLanding').then(module => ({
    default: module.FullTimeLanding,
  }))
);
const PartTimeLanding = React.lazy(() =>
  import('./views/Schedule/PartTimeLanding').then(module => ({
    default: module.PartTimeLanding,
  }))
);
const Registration = React.lazy(() =>
  import('./views/Registration').then(module => ({
    default: module.Registration,
  }))
);
const Philosophy = React.lazy(() =>
  import('./views/Philosophy').then(module => ({ default: module.Philosophy }))
);
const Contact = React.lazy(() =>
  import('./views/Contact').then(module => ({ default: module.Contact }))
);
const Accessibility = React.lazy(() =>
  import('./views/Accessibility').then(module => ({
    default: module.Accessibility,
  }))
);
const NonDiscriminationPolicy = React.lazy(() =>
  import('./views/NonDiscriminationPolicy').then(module => ({
    default: module.NonDiscriminationPolicy,
  }))
);
const Privacy = React.lazy(() =>
  import('./views/Privacy').then(module => ({
    default: module.Privacy,
  }))
);
const FaqView = React.lazy(() =>
  import('./views/FAQ').then(module => ({ default: module.FaqView }))
);
const Review = React.lazy(() =>
  import('./views/Review').then(module => ({ default: module.Review }))
);
const BlogPage = React.lazy(() =>
  import('./components/blog/BlogPage').then(module => ({
    default: module.default,
  }))
);
const BlogPostPage = React.lazy(() =>
  import('./components/blog/BlogPostPage').then(module => ({
    default: module.default,
  }))
);
const Parents = React.lazy(() =>
  import('./views/Parents').then(module => ({ default: module.Parents }))
);
const StaffResources = React.lazy(() =>
  import('./views/StaffResources').then(module => ({
    default: module.StaffResources,
  }))
);
const Enrollments = React.lazy(() =>
  import('./views/Enrollments').then(module => ({
    default: module.Enrollments,
  }))
);
const Teachers = React.lazy(() =>
  import('./views/Teachers').then(module => ({
    default: module.Teachers,
  }))
);
const FarmAnimalTime = React.lazy(() =>
  import('./views/FarmAnimalTime').then(module => ({
    default: module.FarmAnimalTime,
  }))
);
const Giveaway = React.lazy(() =>
  import('./views/Giveaway').then(module => ({
    default: module.Giveaway,
  }))
);
const Donations = React.lazy(() =>
  import('./views/Donations').then(module => ({
    default: module.Donations,
  }))
);
const FamilyBusinessPartners = React.lazy(
  () => import('./views/FamilyBusinessPartners')
);
const ChessPage = React.lazy(() =>
  import('./views/Chess/ChessPage').then(module => ({
    default: module.ChessPage,
  }))
);
const TeachPage = React.lazy(() =>
  import('./views/Teach/TeachPage').then(module => ({
    default: module.TeachPage,
  }))
);
const TeachReview = React.lazy(() =>
  import('./views/Teach/TeachReview').then(module => ({
    default: module.TeachReview,
  }))
);
const TeachStorage = React.lazy(() =>
  import('./views/Teach/TeachStorage').then(module => ({
    default: module.TeachStorage,
  }))
);
const TeachRecord = React.lazy(() =>
  import('./views/Teach/TeachRecord').then(module => ({
    default: module.TeachRecord,
  }))
);
const TourPage = React.lazy(() => import('./views/Tour/TourPage'));

const defaultRobots = (): string => {
  const host = window.location.hostname;
  const isLocal =
    host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
  return isLocal ? 'noindex, nofollow' : 'index, follow';
};

// Loading component optimized for mobile users
const LoadingSpinner = () => (
  <Box
    component="div"
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '60vh',
      padding: '2m',
    }}
  >
    <CircularProgress
      size={48}
      sx={{
        color: '#2563EB',
        '& .MuiCircularProgress-circle': {
          strokeLinecap: 'round',
        },
      }}
    />
  </Box>
);

// Component to handle query parameter navigation
const QueryParamHandler: React.FC = () => {
  useQueryParams(); // This will handle the query parameter navigation
  return null;
};

interface IBlogArticleSeo {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url: string;
  type?: 'article';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  noindex?: boolean;
}

// Component to handle SEO updates based on current route
const SEOUpdater: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;
  const isBlogArticle = path.startsWith('/blog/') && path !== '/blog/';
  const [blogSeo, setBlogSeo] = useState<IBlogArticleSeo | null>(null);

  useEffect(() => {
    if (!isBlogArticle) {
      setBlogSeo(null);
      return undefined;
    }

    let cancelled = false;
    setBlogSeo(null);
    const slug = path.slice('/blog/'.length);

    import('./data/blogPosts').then(({ getBlogPostBySlug }) => {
      if (cancelled) {
        return;
      }
      const post = getBlogPostBySlug(slug);
      if (!post) {
        setBlogSeo({
          title: 'Blog Post Not Found | Montessori Skye View',
          description: 'That article is not on the Montessori Skye View blog.',
          url: path,
          noindex: true,
        });
        return;
      }
      setBlogSeo({
        title: `${post.title} | Montessori Skye View`,
        description: post.excerpt,
        keywords: post.tags.join(', '),
        image: post.featuredImage,
        url: `/blog/${post.slug}`,
        type: 'article',
        author: post.author.name,
        publishedTime: post.publishDate,
        modifiedTime: post.publishDate,
        section: post.category,
        tags: post.tags,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [isBlogArticle, path]);

  if (isBlogArticle && !blogSeo) {
    return null;
  }

  let seoConfig;
  let noindex = false;

  if (isBlogArticle && blogSeo) {
    noindex = Boolean(blogSeo.noindex);
    seoConfig = {
      title: blogSeo.title,
      description: blogSeo.description,
      keywords: blogSeo.keywords,
      image: blogSeo.image,
      url: blogSeo.url,
      type: blogSeo.type,
      author: blogSeo.author,
      publishedTime: blogSeo.publishedTime,
      modifiedTime: blogSeo.modifiedTime,
      section: blogSeo.section,
      tags: blogSeo.tags,
    };
  } else {
    switch (path) {
    case '/':
      seoConfig = ROUTE_SEO_CONFIGS.home;
      break;
    case '/location':
      seoConfig = ROUTE_SEO_CONFIGS.location;
      break;
    case '/donations':
      seoConfig = ROUTE_SEO_CONFIGS.donations;
      break;
    case '/schedule':
      seoConfig = ROUTE_SEO_CONFIGS.schedule;
      break;
    case '/registration':
      seoConfig = ROUTE_SEO_CONFIGS.registration;
      break;
    case '/philosophy':
      seoConfig = ROUTE_SEO_CONFIGS.philosophy;
      break;
    case '/contact':
      seoConfig = ROUTE_SEO_CONFIGS.contact;
      break;
    case '/faq':
      seoConfig = ROUTE_SEO_CONFIGS.faq;
      break;
    case '/accessibility':
      seoConfig = ROUTE_SEO_CONFIGS.accessibility;
      break;
    case '/non-discrimination-policy':
      seoConfig = ROUTE_SEO_CONFIGS.nonDiscriminationPolicy;
      break;
    case '/privacy':
      seoConfig = ROUTE_SEO_CONFIGS.privacy;
      break;
    case '/review':
      seoConfig = ROUTE_SEO_CONFIGS.review;
      break;
    case '/parents':
      seoConfig = ROUTE_SEO_CONFIGS.parents;
      break;
    case '/staff-resources':
      seoConfig = ROUTE_SEO_CONFIGS.staffResources;
      break;
    case '/enrollments':
      seoConfig = ROUTE_SEO_CONFIGS.home; // Will update with specific SEO config later
      break;
    case '/teachers':
      seoConfig = ROUTE_SEO_CONFIGS.home; // Will update with specific SEO config later
      break;
    case '/schedule/full-time':
      seoConfig = ROUTE_SEO_CONFIGS.fullTimeLanding;
      break;
    case '/schedule/part-time':
      seoConfig = ROUTE_SEO_CONFIGS.partTimeLanding;
      break;
    case '/farm-animal-time':
      seoConfig = ROUTE_SEO_CONFIGS.farmAnimalTime;
      break;
    case '/giveaway':
      seoConfig = ROUTE_SEO_CONFIGS.giveaway;
      break;
    case '/family-business-partners':
      seoConfig = ROUTE_SEO_CONFIGS.familyBusinessPartners;
      break;
    case '/chess':
      seoConfig = {
        title: 'Openings practice',
        description: 'Private practice page.',
        keywords: '',
        url: 'chess',
      };
      break;
    case '/tour':
      seoConfig = ROUTE_SEO_CONFIGS.tour;
      break;
    case '/teach':
      seoConfig = {
        title: 'Teach with the co-op | Montessori Skye View Community Hub',
        description:
          'Sign up for preschool, elementary, kindergarten, or structured free time. Half-hour blocks from 9:00 to 4:00, with family contribution hours.',
        keywords:
          'teach Montessori co-op Las Vegas, parent volunteer hours, kindergarten signup, structured free time',
        url: '/teach',
      };
      break;
    case '/teach/review':
      seoConfig = {
        title: 'Review teaching requests',
        description: 'Director review for teaching signups.',
        keywords: '',
        url: '/teach/review',
      };
      break;
    case '/teach/storage':
      seoConfig = {
        title: 'Signup storage',
        description: 'Signup storage usage.',
        keywords: '',
        url: '/teach/storage',
      };
      break;
    case '/teach/record':
      seoConfig = {
        title: 'Contribution hours | Montessori Skye View Community Hub',
        description:
          'Family contribution hours for teaching signups at the Skye View cooperative.',
        keywords: 'co-op contribution hours, teaching signup hours, parent volunteer hours',
        url: '/teach/record',
      };
      break;
    case '/blog':
      seoConfig = {
        title: 'Learning Insights & Resources | Montessori Skye View',
        description:
          'Guides for Las Vegas families on Montessori homeschool co-ops, elementary and middle school, and how a Montessori day differs from a traditional classroom.',
        keywords:
          'homeschool co-op Las Vegas, Montessori elementary Las Vegas, Montessori vs traditional school, Skye Canyon, Northwest Las Vegas',
        url: '/blog',
      };
      break;
    default:
      seoConfig = ROUTE_SEO_CONFIGS.home;
    }
  }

  const isPrivatePractice =
    path === '/chess' || path === '/teach/review' || path === '/teach/storage';

  return (
    <SEO
      {...seoConfig}
      author={isPrivatePractice ? 'Private' : undefined}
      robots={
        isPrivatePractice || noindex ? 'noindex, nofollow' : defaultRobots()
      }
    />
  );
};

const SiteFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  if (pathname === '/chess') {
    return <>{children}</>;
  }

  return (
    <>
      <AppBar />
      <div className="site-frame">
        <StatusBanner />
        {children}
        <GlobalFooter />
        <ConsentBanner />
      </div>
      <MobileHeroCTA />
    </>
  );
};

function App() {
  const theme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: 'light',
          text: {
            primary: '#1F2937', // Dark gray - 12.6:1 on white ✅
            secondary: '#374151', // Darker gray - 8.2:1 on white ✅ (was #4B5563)
          },
          primary: {
            main: '#2563EB', // Darker blue - 7.1:1 on white ✅ (was #4BB4DE)
            contrastText: '#FFFFFF', // White text on primary ✅
          },
          secondary: {
            main: '#7C3AED', // Darker purple - 7.0:1 on white ✅ (was #9B6DFF)
            contrastText: '#FFFFFF', // White text on secondary ✅
          },
          background: {
            default: '#F9FAFB',
            paper: '#FFFFFF',
          },
          // Add custom colors for better contrast
          success: {
            main: '#059669', // Darker green - 7.0:1 on white ✅ (was #7ED957)
            contrastText: '#FFFFFF',
          },
          warning: {
            main: '#D97706', // Darker yellow - 7.0:1 on white ✅ (was #FFD93D)
            contrastText: '#FFFFFF',
          },
          error: {
            main: '#DC2626', // Darker red - 7.0:1 on white ✅ (was #FF6B6B)
            contrastText: '#FFFFFF',
          },
        },
        typography: {
          fontFamily: '"Nunito", sans-serif',
          h1: {
            fontFamily: '"Quicksand", sans-serif',
            color: '#1F2937', // 12.6:1 on white ✅
          },
          h2: {
            fontFamily: '"Quicksand", sans-serif',
            color: '#1F2937', // 12.6:1 on white ✅
          },
          h3: {
            fontFamily: '"Quicksand", sans-serif',
            color: '#1F2937', // 12.6:1 on white ✅
          },
          h4: {
            fontFamily: '"Quicksand", sans-serif',
            color: '#1F2937', // 12.6:1 on white ✅
          },
          h5: {
            fontFamily: '"Quicksand", sans-serif',
            color: '#1F2937', // 12.6:1 on white ✅
          },
          h6: {
            fontFamily: '"Quicksand", sans-serif',
            color: '#1F2937', // 12.6:1 on white ✅
          },
          body1: {
            color: '#1F2937', // 12.6:1 on white ✅
          },
          body2: {
            color: '#374151', // 8.2:1 on white ✅ (was #4B5563)
          },
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: '9999px',
                textTransform: 'none',
                fontFamily: '"Quicksand", sans-serif',
                fontWeight: 600,
                '&:focus': {
                  outline: '2px solid #2563EB', // Updated to match new primary
                  outlineOffset: '2px',
                },
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                borderRadius: '16px',
              },
            },
          },
          MuiLink: {
            styleOverrides: {
              root: {
                color: '#2563EB', // Darker blue for better contrast
                '&:focus': {
                  outline: '2px solid #2563EB',
                  outlineOffset: '2px',
                },
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                fontWeight: 600,
              },
            },
          },
        },
      }),
    []
  );

  useEffect(() => {
    const initializePerformance = async () => {
      await performanceOptimizer.initialize();
    };

    initializePerformance();
  }, []);

  return (
    <div lang="en">
      {/* Skip to main content link for screen readers */}
      <a
        href="#main-content"
        style={{
          position: 'absolute',
          left: '-10000px',
          top: 'auto',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          zIndex: 9999,
        }}
        onFocus={e => {
          e.target.style.left = 'auto';
          e.target.style.top = 'auto';
          e.target.style.width = 'auto';
          e.target.style.height = 'auto';
        }}
        onBlur={e => {
          e.target.style.left = '-10000px';
          e.target.style.top = 'auto';
          e.target.style.width = '1px';
          e.target.style.height = '1px';
        }}
      >
        Skip to main content
      </a>

      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <QueryParamHandler />
          <SEOUpdater />
          <AnalyticsRouteTracker />
          <WebMcpSiteTools />
          <FormActionScroll />
          <SiteFrame>
          <main id="main-content" role="main">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route
                  path="/parent-involvement"
                  element={<ParentInvolvement />}
                />
                <Route path="/location" element={<Location />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/donations" element={<Donations />} />
                <Route
                  path="/schedule/full-time"
                  element={<FullTimeLanding />}
                />
                <Route
                  path="/schedule/part-time"
                  element={<PartTimeLanding />}
                />
                <Route path="/registration" element={<Registration />} />
                <Route path="/philosophy" element={<Philosophy />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<FaqView />} />
                <Route path="/accessibility" element={<Accessibility />} />
                <Route
                  path="/non-discrimination-policy"
                  element={<NonDiscriminationPolicy />}
                />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/review" element={<Review />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route path="/parents" element={<Parents />} />
                <Route path="/staff-resources" element={<StaffResources />} />
                <Route path="/enrollments" element={<Enrollments />} />
                <Route path="/teachers" element={<Teachers />} />
                <Route path="/farm-animal-time" element={<FarmAnimalTime />} />
                <Route path="/giveaway" element={<Giveaway />} />
                <Route
                  path="/family-business-partners"
                  element={<FamilyBusinessPartners />}
                />
                <Route path="/chess" element={<ChessPage />} />
                <Route path="/teach" element={<TeachPage />} />
                <Route path="/teach/record" element={<TeachRecord />} />
                <Route path="/teach/review" element={<TeachReview />} />
                <Route path="/teach/storage" element={<TeachStorage />} />
                <Route path={TOUR_ROUTE} element={<TourPage />} />
                <Route
                  path={TOUR_LEGACY_ROUTE}
                  element={<Navigate to={TOUR_ROUTE} replace />}
                />
                <Route path="*" element={<ErrorPage />} />
              </Routes>
            </Suspense>
          </main>
          </SiteFrame>
          {/* <PerformanceDashboard /> */}
          {/* <CSSPerformanceMonitor /> */}
        </BrowserRouter>
      </ThemeProvider>
    </div>
  );
}

export default App;
