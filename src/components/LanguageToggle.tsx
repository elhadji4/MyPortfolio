import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Loader2 } from 'lucide-react';

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const toggleLanguage = async (lang: 'en' | 'fr') => {
    if (lang === language || isChanging) return;

    setIsChanging(true);
    setIsOpen(false);

    // Visual feedback delay to show the transition is happening
    await new Promise(resolve => setTimeout(resolve, 100));

    setLanguage(lang);

    // Short delay to allow components to update
    setTimeout(() => {
      setIsChanging(false);
    }, 300);
  };

  return (
    <div className="fixed bottom-52 right-6 z-50" ref={dropdownRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (!isChanging) {
            setIsOpen(!isOpen);
          }
        }}
        disabled={isChanging}
        className="bg-accent text-white p-3 rounded-full shadow-lg hover:bg-accent/90 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
        aria-label="Change language"
      >
        {isChanging ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <span className="font-bold">{language.toUpperCase()}</span>
        )}
      </button>
      
      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 bg-white dark:bg-primary-light rounded-lg shadow-lg overflow-hidden">
          <button
            onClick={() => toggleLanguage('en')}
            className={`block w-full text-left px-4 py-2 ${
              language === 'en' 
                ? 'bg-accent/10 text-accent' 
                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-primary'
            }`}
          >
            English
          </button>
          <button
            onClick={() => toggleLanguage('fr')}
            className={`block w-full text-left px-4 py-2 ${
              language === 'fr' 
                ? 'bg-accent/10 text-accent' 
                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-primary'
            }`}
          >
            Français
          </button>
        </div>
      )}
    </div>
  );
}