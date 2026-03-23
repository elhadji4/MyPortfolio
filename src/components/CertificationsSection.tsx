import { Award, Star, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useDataFetching } from '../hooks/useDataFetching';
import { fetchCertificates } from '../lib/supabase';
import LoadingSpinner from './LoadingSpinner';
import { useEffect, useRef, useState } from 'react';

export default function CertificationsSection() {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  
  const defaultCertificates = [
    {
      title: "Data Science Professional Certificate",
      issuer: "Coursera",
      date: "2023",
      link: "#",
      badge: "https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&q=80&w=300"
    },
    {
      title: "Machine Learning Specialization",
      issuer: "Kaggle",
      date: "2023",
      link: "#",
      badge: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=300"
    }
  ];

  const { data: certificates, loading } = useDataFetching(fetchCertificates, defaultCertificates);

  // Clone certificates to create a continuous loop effect
  const allCertificates = [...certificates, ...certificates];

  return (
    <section className="py-20 bg-gradient-to-b from-white to-primary-50 dark:from-primary-dark dark:to-primary-900 transition-colors relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
      <div className="container mx-auto px-6">
        <h2 className="section-title">
          {t('section.certifications')}
        </h2>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto overflow-hidden relative">
            {/* Gradient overlays for smooth fade effect */}
            <div className="absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-white to-transparent dark:from-primary-900 dark:to-transparent"></div>
            <div className="absolute right-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-l from-white to-transparent dark:from-primary-900 dark:to-transparent"></div>
            
            <div 
              ref={containerRef}
              className={`flex gap-8 py-4 ${isPaused ? '' : 'animate-marquee'}`}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              style={{ 
                animationPlayState: isPaused ? 'paused' : 'running',
                width: 'fit-content'
              }}
            >
              {allCertificates.map((cert, index) => (
                <div
                  key={`${cert.id || 'cert'}-${index}`}
                  className="card p-6 hover:translate-y-[-5px] group flex-shrink-0 w-[350px] transition-transform duration-300"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 p-0.5 bg-gradient-to-br from-accent to-purple-500">
                      <img
                        src={cert.badge}
                        alt={cert.title}
                        className="w-full h-full object-cover rounded-[3px]"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-2 text-primary dark:text-white group-hover:text-accent dark:group-hover:text-accent-light transition-colors">
                        {cert.title}
                      </h3>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300 mb-2">
                        <Award size={16} className="text-accent" />
                        <span>{cert.issuer}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm">
                        <Star size={16} className="text-amber-500" />
                        <span>{cert.date}</span>
                      </div>
                      {cert.link && (
                        <a 
                          href={cert.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center mt-2 text-sm text-accent hover:text-accent-dark group"
                        >
                          <span>{t('certifications.viewCertificate')}</span>
                          <ExternalLink size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
                        </a>
                      )}
                    </div>
                  </div>
                  {cert.description && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-300">{cert.description}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}