import React, { Suspense, useEffect, useState } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import {
  CssBaseline,
  ThemeProvider,
  CircularProgress,
  Box,
} from '@mui/material';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { AppBar } from './components/appBar/AppBar';
import { RouteSEO } from './components/shared/RouteSEO';
import { normalizePathname } from './components/shared/SEO';
import { ConsentBanner } from './components/shared/ConsentBanner';
import { FormActionScroll } from './components/shared/FormActionScroll';
import { GlobalFooter } from './components/shared/GlobalFooter';
import { MobileHeroCTA } from './components/shared/MobileHeroCTA';
import { StatusBanner } from './components/shared/StatusBanner';
import AnalyticsRouteTracker from './components/shared/AnalyticsRouteTracker';
import WebMcpSiteTools from './webmcp/WebMcpSiteTools';
import { APP_PAGES } from './routes/pages';
import { useQueryParams } from './hooks/useQueryParams';
import { performanceOptimizer } from './utils/performance';
import { TOUR_LEGACY_ROUTE, TOUR_ROUTE } from './tour/copy';
import { applySeasonalPalette, readAppliedPaletteId } from './theme/applySeasonalPalette';
import { createAppTheme } from './theme/createAppTheme';
import type { PaletteId } from './theme/palettes';
import './site-frame.css';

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
        color: 'var(--color-text)',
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

/** Keep /schedule/ on the same SEO route as /schedule after Netlify pretty URLs. */
const TrailingSlashRedirect: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const normalized = normalizePathname(location.pathname);
    if (normalized !== location.pathname) {
      navigate(`${normalized}${location.search}${location.hash}`, {
        replace: true,
      });
    }
  }, [location.hash, location.pathname, location.search, navigate]);

  return null;
};

const SiteFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  if (normalizePathname(pathname) === '/chess') {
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

interface IAppProps {
  /**
   * Palette the HTML was pre-rendered with. The first render has to match it,
   * even if the season has changed since the build. The effect below then
   * switches to today's palette.
   */
  initialPaletteId?: PaletteId;
}

/** The whole site, inside whichever router the caller provides. */
export const AppContent: React.FC<IAppProps> = ({ initialPaletteId }) => {
  const [skipLinkVisible, setSkipLinkVisible] = useState(false);
  const [paletteId, setPaletteId] = useState(
    () => initialPaletteId ?? readAppliedPaletteId()
  );
  const theme = React.useMemo(() => createAppTheme(paletteId), [paletteId]);

  useEffect(() => {
    setPaletteId(applySeasonalPalette());
  }, []);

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
          left: skipLinkVisible ? 'auto' : '-10000px',
          top: 'auto',
          width: skipLinkVisible ? 'auto' : '1px',
          height: skipLinkVisible ? 'auto' : '1px',
          overflow: 'hidden',
          zIndex: 9999,
        }}
        onFocus={() => setSkipLinkVisible(true)}
        onBlur={() => setSkipLinkVisible(false)}
      >
        Skip to main content
      </a>

      <ThemeProvider theme={theme}>
        <CssBaseline />
        <QueryParamHandler />
        <TrailingSlashRedirect />
        <RouteSEO />
        <AnalyticsRouteTracker />
        <WebMcpSiteTools />
        <FormActionScroll />
        <SiteFrame>
          <main id="main-content" role="main">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                {APP_PAGES.map(({ path, Component }) => (
                  <Route key={path} path={path} element={<Component />} />
                ))}
                <Route
                  path={TOUR_LEGACY_ROUTE}
                  element={<Navigate to={TOUR_ROUTE} replace />}
                />
              </Routes>
            </Suspense>
          </main>
        </SiteFrame>
        {/* <PerformanceDashboard /> */}
        {/* <CSSPerformanceMonitor /> */}
      </ThemeProvider>
    </div>
  );
};

const App: React.FC<IAppProps> = props => (
  <HelmetProvider>
    <BrowserRouter>
      <AppContent {...props} />
    </BrowserRouter>
  </HelmetProvider>
);

export default App;
