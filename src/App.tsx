import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ClinicalProvider } from './lib/clinicalStore';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LoadingScreen } from './components/shared/LoadingScreen';
import { EASE_PREMIUM } from './components/motion/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { CaregiverPortalPage } from './pages/CaregiverPortalPage';
import { ClinicianDashboardPage } from './pages/ClinicianDashboardPage';
import { FamilyDashboardPage } from './pages/FamilyDashboardPage';
import { PricingPage } from './pages/PricingPage';
import { PartnershipsPage } from './pages/PartnershipsPage';
import { TeamPage } from './pages/TeamPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function AppLayout() {
  const { pathname } = useLocation();
  const isPortalRoute =
    pathname.startsWith('/caregiver') ||
    pathname.startsWith('/c/') ||
    pathname.startsWith('/clinician') ||
    pathname.startsWith('/family') ||
    pathname.startsWith('/f/');

  return (
    <div className="flex min-h-screen flex-col">
      {!isPortalRoute && <Navbar />}
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: EASE_PREMIUM }}
          className="flex-1"
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/caregiver" element={<CaregiverPortalPage />} />
            <Route path="/c/:token" element={<CaregiverPortalPage />} />
            <Route path="/clinician" element={<ClinicianDashboardPage />} />
            <Route path="/family" element={<FamilyDashboardPage />} />
            <Route path="/f/:token" element={<FamilyDashboardPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/partnerships" element={<PartnershipsPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      {!isPortalRoute && <Footer />}
    </div>
  );
}

export function App() {
  const [bootPhase, setBootPhase] = useState<'loading' | 'exiting' | 'ready'>(
    'loading'
  );

  useEffect(() => {
    const t1 = setTimeout(() => setBootPhase('exiting'), 340);
    const t2 = setTimeout(() => setBootPhase('ready'), 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ClinicalProvider>
        {bootPhase !== 'ready' && (
          <LoadingScreen exiting={bootPhase === 'exiting'} />
        )}
        <BrowserRouter>
          <ScrollToTop />
          <AppLayout />
        </BrowserRouter>
      </ClinicalProvider>
    </MotionConfig>
  );
}

export default App;
