import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { ClinicalProvider } from './lib/clinicalStore';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { EASE_PREMIUM } from './components/motion/MotionPrimitives';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const CaregiverPortalPage = lazy(() =>
  import('./pages/CaregiverPortalPage').then((m) => ({
    default: m.CaregiverPortalPage,
  }))
);
const ClinicianDashboardPage = lazy(() =>
  import('./pages/ClinicianDashboardPage').then((m) => ({
    default: m.ClinicianDashboardPage,
  }))
);
const FamilyDashboardPage = lazy(() =>
  import('./pages/FamilyDashboardPage').then((m) => ({
    default: m.FamilyDashboardPage,
  }))
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const PartnershipsPage = lazy(() =>
  import('./pages/PartnershipsPage').then((m) => ({
    default: m.PartnershipsPage,
  }))
);
const TeamPage = lazy(() =>
  import('./pages/TeamPage').then((m) => ({ default: m.TeamPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [pathname, prefersReduced]);
  return null;
}

const RouteLoadingBar: React.FC = () => (
  <div className="min-h-[60vh] w-full">
    <div className="h-0.5 w-full overflow-hidden bg-slate-100">
      <div className="h-full w-1/3 animate-pulse rounded-full bg-teal-600" />
    </div>
  </div>
);

const MarketingLayout: React.FC = () => {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <motion.main
        id="main-content"
        key={pathname}
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: EASE_PREMIUM }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>
      <Footer />
    </div>
  );
};

function getRouteTransitionKey(pathname: string): string {
  if (pathname.startsWith('/caregiver') || pathname.startsWith('/c/')) {
    return 'portal-caregiver';
  }
  if (pathname.startsWith('/clinician')) {
    return 'portal-clinician';
  }
  if (pathname.startsWith('/family') || pathname.startsWith('/f/')) {
    return 'portal-family';
  }
  return pathname;
}

function AppRoutes() {
  const { pathname } = useLocation();
  const portalKey = getRouteTransitionKey(pathname);
  const isPortal = portalKey.startsWith('portal-');

  return (
    <Suspense fallback={<RouteLoadingBar />}>
      {isPortal ? (
        <motion.div
          key={portalKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: EASE_PREMIUM }}
        >
          <Routes>
            <Route path="/caregiver" element={<CaregiverPortalPage />} />
            <Route path="/c/:token" element={<CaregiverPortalPage />} />
            <Route path="/clinician" element={<ClinicianDashboardPage />} />
            <Route path="/family" element={<FamilyDashboardPage />} />
            <Route path="/f/:token" element={<FamilyDashboardPage />} />
          </Routes>
        </motion.div>
      ) : (
        <Routes>
          <Route element={<MarketingLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/partnerships" element={<PartnershipsPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      )}
    </Suspense>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ClinicalProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppRoutes />
        </BrowserRouter>
      </ClinicalProvider>
    </MotionConfig>
  );
}

export default App;
