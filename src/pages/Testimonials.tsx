import { useState } from 'react';
import { MessageSquare, ArrowRight } from 'lucide-react';
import TestimonialForm from '../components/admin/TestimonialForm';
import { useLanguage } from '../context/LanguageContext';
import { useDataFetching } from '../hooks/useDataFetching';
import { fetchPublicTestimonials } from '../lib/supabase';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Testimonials() {
  const [showForm, setShowForm] = useState(false);
  const { t } = useLanguage();

  // Empty default array - we'll only show actual testimonials from the database
  const defaultTestimonials: any[] = [];

  const { data: testimonials, loading, refresh } = useDataFetching(fetchPublicTestimonials, defaultTestimonials);

  const handleFormSuccess = () => {
    setShowForm(false);
    // Refresh testimonials after submission
    refresh();
  };

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-dark pt-20 transition-colors">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-center mb-6 animate-fade-up text-primary dark:text-white relative inline-block">
          {t('testimonials.title')}
          <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500 rounded-full"></span>
        </h1>
        <p className="text-xl text-center text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto animate-fade-up">
          {t('testimonials.subtitle')}
        </p>
        
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="large" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 mb-16">
              {testimonials.length > 0 ? (
                testimonials.map((testimonial, index) => (
                  <div key={testimonial.id || index} className="card p-6 animate-fade-up group hover:translate-y-[-5px] transition-transform" style={{ animationDelay: `${index * 100}ms` }}>
                    <div className="relative mb-6">
                      <div className="absolute -top-4 -left-4 text-accent/10 dark:text-accent/5">
                        <MessageSquare size={64} />
                      </div>
                      <blockquote className="italic text-gray-700 dark:text-gray-300 border-l-4 border-accent pl-4 py-2 mb-2 relative z-10">
                        "{testimonial.quote}"
                      </blockquote>
                    </div>
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-full overflow-hidden mr-4 p-0.5 bg-gradient-to-br from-accent to-purple-500">
                        <img 
                          src={testimonial.image || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300"} 
                          alt={testimonial.author}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-primary dark:text-white group-hover:text-accent transition-colors">{testimonial.author}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-12 card">
                  <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-600 dark:text-gray-300">{t('testimonials.noTestimonials')}</p>
                </div>
              )}
            </div>
          )}
          
          {/* Add Testimonial Button */}
          <div className="text-center mb-16">
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn btn-primary inline-flex items-center gap-2 group"
            >
              <MessageSquare size={20} />
              {showForm ? t('testimonials.hide') : t('testimonials.share')}
              {!showForm && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </div>
          
          {/* Testimonial Form */}
          {showForm && (
            <div className="animate-fade-up">
              <TestimonialForm onSuccess={handleFormSuccess} isAdmin={false} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}