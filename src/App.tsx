import { Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import BackToTop from './components/BackToTop';
import ThemeToggle from './components/ThemeToggle';
import LanguageToggle from './components/LanguageToggle';
import ChatAssistant from './components/ChatAssistant';
import Home from './pages/Home';
import AboutMe from './pages/AboutMe';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';
import { useLanguage } from './context/LanguageContext';

const Projects = lazy(() => import('./pages/Projects'));
const Education = lazy(() => import('./pages/Education'));
const Testimonials = lazy(() => import('./pages/Testimonials'));
const Admin = lazy(() => import('./pages/admin/Admin'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <LoadingSpinner size="large" />
    </div>
  );
}

function App() {
  const location = useLocation();
  const { language } = useLanguage();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [routeKey, setRouteKey] = useState(0);

  // Handle navigation changes - force full remount
  useEffect(() => {
    setIsTransitioning(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Increment key to force complete remount of all routes
    setRouteKey(prev => prev + 1);

    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 150);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  // Handle language changes - force full remount
  useEffect(() => {
    setIsTransitioning(true);

    // Increment key to force complete remount with new language
    setRouteKey(prev => prev + 1);

    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [language]);

  return (
    <>
      <Navbar />
      <div
        className={`transition-opacity duration-300 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Suspense fallback={<PageLoader />}>
          <Routes key={`${routeKey}-${language}-${location.pathname}`}>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/education" element={<Education />} />
            <Route path="/about" element={<AboutMe />} />
            <Route path="/testimonials" element={<Testimonials />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute>
                  <Admin />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </div>
      <BackToTop />
      <ThemeToggle />
      <LanguageToggle />
      <ChatAssistant />
    </>
  );
}

export default App;