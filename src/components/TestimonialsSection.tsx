import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useDataFetching } from '../hooks/useDataFetching';
import { fetchPublicTestimonials } from '../lib/supabase';
import LoadingSpinner from './LoadingSpinner';

export default function TestimonialsSection() {
  const { t } = useLanguage();
  
  // Empty default array - we'll only show actual testimonials from the database
  const defaultTestimonials: any[] = [];

  const { data: testimonials, loading } = useDataFetching(fetchPublicTestimonials, defaultTestimonials);
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = () => {
    if (testimonials.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }
  };

  const prev = () => {
    if (testimonials.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    }
  };

  return (
    <section className="py-20 bg-primary-50 dark:bg-primary transition-colors relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-5"></div>
      <div className="container mx-auto px-6 relative z-10">
        <h2 className="section-title">
          {t('section.testimonials')}
        </h2>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
         ) : testimonials.length > 0 ? (
          <div className="max-w-4xl mx-auto relative">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {testimonials.map((testimonial, index) => (
                  <div
                    key={testimonial.id || index}
                    className="w-full flex-shrink-0 px-4"
                  >
                    <div className="card p-8 animate-fade-up">
                      <div className="relative mb-8">
                        <Quote className="text-accent/20 absolute -top-6 -left-6" size={80} />
                        <Quote className="text-accent mb-4" size={32} />
                        <p className="text-lg mb-6 text-gray-700 dark:text-gray-200 italic relative z-10">
                          "{testimonial.quote}"
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full overflow-hidden p-0.5 bg-gradient-to-br from-accent to-purple-500">
                          <img
                            src={testimonial.image || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300"}
                            alt={testimonial.author}
                            className="w-full h-full rounded-full object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-primary dark:text-white">
                            {testimonial.author}
                          </h4>
                          <p className="text-gray-600 dark:text-gray-300 text-sm">
                            {testimonial.role}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {testimonials.length > 1 && (
              <div className="flex justify-center gap-4 mt-8">
                <button
                  onClick={prev}
                  className="p-3 rounded-full bg-white dark:bg-primary-light shadow-lg hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors group"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft size={24} className="text-accent group-hover:text-accent-dark transition-colors" />
                </button>
                <button
                  onClick={next}
                  className="p-3 rounded-full bg-white dark:bg-primary-light shadow-lg hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors group"
                  aria-label="Next testimonial"
                >
                  <ChevronRight size={24} className="text-accent group-hover:text-accent-dark transition-colors" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto card p-8 text-center">
            <Quote className="text-accent/20 mx-auto mb-4" size={64} />
            <p className="text-gray-600 dark:text-gray-300">{t('testimonials.noTestimonials')}</p>
          </div>
        )}
      </div>
    </section>
  );
}