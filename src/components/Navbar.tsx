import { Menu, X, BookOpen } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const links = [
    { path: '/', label: t('nav.home') },
    { path: '/projects', label: t('nav.projects') },
    { path: '/education', label: t('nav.education') },
    { path: '/about', label: t('nav.about') },
    { path: '/testimonials', label: t('nav.testimonials') }
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  // Determine if we're on the home page
  const isHomePage = location.pathname === '/';

  const handleLogoClick = () => {
    if (isHomePage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${
      isScrolled || !isHomePage ? 'bg-white/95 dark:bg-primary-900/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link
              to="/"
              onClick={handleLogoClick}
              className="flex-shrink-0 flex items-center"
            >
              <BookOpen size={24} className={`mr-2 ${isScrolled || !isHomePage ? 'text-accent' : 'text-white'}`} />
              <span className={`text-xl font-bold transition-colors ${
                isScrolled || !isHomePage ? 'text-primary dark:text-white' : 'text-white'
              }`}>Nahim Hadji</span>
            </Link>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center space-x-4">
            {links.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-accent text-white'
                    : isScrolled || !isHomePage
                    ? 'text-primary dark:text-white hover:bg-accent/10 dark:hover:bg-accent/20'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                {link.label}
              </Link>
            ))}
            
            {user ? (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/admin')
                    ? 'bg-accent text-white'
                    : isScrolled || !isHomePage
                    ? 'text-primary dark:text-white hover:bg-accent/10 dark:hover:bg-accent/20'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                Admin
              </Link>
            ) : (
              <Link
                to="/login"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/login')
                    ? 'bg-accent text-white'
                    : isScrolled || !isHomePage
                    ? 'text-primary dark:text-white hover:bg-accent/10 dark:hover:bg-accent/20'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`inline-flex items-center justify-center p-2 rounded-md transition-colors ${
                isScrolled || !isHomePage ? 'text-primary dark:text-white hover:bg-gray-100 dark:hover:bg-primary-800/50' : 'text-white hover:bg-white/10'
              }`}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white dark:bg-primary shadow-lg">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {links.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive(link.path)
                    ? 'bg-accent text-white'
                    : 'text-primary dark:text-white hover:bg-accent/10 dark:hover:bg-accent/20'
                }`}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            {user ? (
              <Link
                to="/admin"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive('/admin')
                    ? 'bg-accent text-white'
                    : 'text-primary dark:text-white hover:bg-accent/10 dark:hover:bg-accent/20'
                }`}
                onClick={() => setIsOpen(false)}
              >
                Admin
              </Link>
            ) : (
              <Link
                to="/login"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive('/login')
                    ? 'bg-accent text-white'
                    : 'text-primary dark:text-white hover:bg-accent/10 dark:hover:bg-accent/20'
                }`}
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}