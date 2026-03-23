import { BookOpen, Calendar, MapPin, GraduationCap, ArrowRight, Award, Briefcase } from 'lucide-react';
import { fetchEducation } from '../lib/supabase';
import { useDataFetching } from '../hooks/useDataFetching';
import LoadingSpinner from '../components/LoadingSpinner';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Education() {
  const { t } = useLanguage();
  
  const defaultEducation = [
    {
      degree: "Master en Data Science",
      school: "Université Paris-Saclay",
      period: "2023 - Present",
      location: "Paris, France",
      courses: [
        "Machine Learning",
        "Deep Learning",
        "Statistical Analysis",
        "Big Data Processing",
        "Data Visualization"
      ]
    },
    {
      degree: "Licence en Informatique",
      school: "Université Paris-Est Créteil",
      period: "2020 - 2023",
      location: "Créteil, France",
      courses: [
        "Algorithms",
        "Database Systems",
        "Web Development",
        "Object-Oriented Programming",
        "Software Engineering"
      ]
    }
  ];

  const { data: education, loading } = useDataFetching(fetchEducation, defaultEducation);

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-dark pt-20 transition-colors">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-center mb-12 animate-fade-up text-primary dark:text-white relative inline-block">
          {t('education.title')}
          <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500 rounded-full"></span>
        </h1>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
        ) : (
          <div className="max-w-5xl mx-auto">
            {/* CV-style layout */}
            <div className="flex flex-col md:flex-row gap-8">
              {/* Left sidebar */}
              <div className="md:w-1/3">
                <div className="sticky top-24">
                  <div className="card p-6 mb-6">
                    <div className="flex items-center mb-4">
                      <div className="p-3 rounded-full bg-primary-50 dark:bg-primary-700 text-accent mr-3">
                        <GraduationCap size={24} />
                      </div>
                      <h2 className="text-xl font-bold text-primary dark:text-white">{t('section.education')}</h2>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      {t('education.description')}
                    </p>
                    <div className="border-t dark:border-gray-700 pt-4 mt-4">
                      <h3 className="font-semibold text-primary dark:text-white mb-2">{t('section.keyHighlights')}</h3>
                      <ul className="space-y-2">
                        <li className="flex items-center text-gray-600 dark:text-gray-300">
                          <span className="w-2 h-2 bg-accent rounded-full mr-2 flex-shrink-0"></span>
                          <span>{t('education.master')}</span>
                        </li>
                        <li className="flex items-center text-gray-600 dark:text-gray-300">
                          <span className="w-2 h-2 bg-accent rounded-full mr-2 flex-shrink-0"></span>
                          <span>{t('education.bachelor')}</span>
                        </li>
                        <li className="flex items-center text-gray-600 dark:text-gray-300">
                          <span className="w-2 h-2 bg-accent rounded-full mr-2 flex-shrink-0"></span>
                          <span>{t('education.focus')}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="card p-6">
                    <div className="flex items-center mb-4">
                      <div className="p-3 rounded-full bg-primary-50 dark:bg-primary-700 text-purple-500 mr-3">
                        <Award size={24} />
                      </div>
                      <h2 className="text-xl font-bold text-primary dark:text-white">{t('section.skills')}</h2>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-primary dark:text-white mb-2 flex items-center">
                          <BookOpen size={16} className="text-accent mr-2" />
                          {t('section.programming')}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <span className="badge badge-blue">Python</span>
                          <span className="badge badge-blue">SQL</span>
                          <span className="badge badge-blue">JavaScript</span>
                          <span className="badge badge-blue">R</span>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-semibold text-primary dark:text-white mb-2 flex items-center">
                          <BookOpen size={16} className="text-green-500 mr-2" />
                          {t('section.dataScience')}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <span className="badge badge-green">Machine Learning</span>
                          <span className="badge badge-green">Data Analysis</span>
                          <span className="badge badge-green">Statistics</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t dark:border-gray-700">
                      <Link to="/about" className="text-accent hover:text-accent-dark inline-flex items-center group">
                        <span>{t('section.viewAllSkills')}</span>
                        <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Main content - Education timeline */}
              <div className="md:w-2/3">
                <div className="card p-6 mb-6">
                  <div className="flex items-center mb-6">
                    <div className="p-3 rounded-full bg-primary-50 dark:bg-primary-700 text-accent mr-3">
                      <Briefcase size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-primary dark:text-white">{t('section.academicJourney')}</h2>
                  </div>
                  
                  <div className="relative pl-8 border-l-2 border-accent/30 dark:border-accent/20 space-y-12">
                    {education.map((edu, index) => (
                      <div 
                        key={edu.id || index}
                        className="relative animate-fade-up"
                        style={{ animationDelay: `${index * 150}ms` }}
                      >
                        {/* Timeline dot */}
                        <div className="absolute left-[-25px] w-6 h-6 rounded-full bg-white dark:bg-primary border-2 border-accent flex items-center justify-center">
                          <div className="w-2 h-2 bg-accent rounded-full"></div>
                        </div>
                        
                        {/* Content */}
                        <div className="card p-6 hover:translate-y-[-5px] transition-transform relative overflow-hidden group border border-gray-100 dark:border-gray-800">
                          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
                          
                          <div className="mb-4">
                            <h2 className="text-xl font-bold text-primary dark:text-white group-hover:text-accent transition-colors">{edu.degree}</h2>
                            <p className="text-lg text-gray-600 dark:text-gray-300">{edu.school}</p>
                          </div>
                          
                          <div className="space-y-3 mb-4">
                            <div className="flex items-center text-gray-600 dark:text-gray-300">
                              <div className="p-1 rounded-full bg-primary-50 dark:bg-primary-700 text-accent mr-2">
                                <Calendar size={16} />
                              </div>
                              <span>{edu.period || `${edu.start_date || ''} - ${edu.end_date || 'Present'}`}</span>
                            </div>
                            
                            {edu.location && (
                              <div className="flex items-center text-gray-600 dark:text-gray-300">
                                <div className="p-1 rounded-full bg-primary-50 dark:bg-primary-700 text-accent mr-2">
                                  <MapPin size={16} />
                                </div>
                                <span>{edu.location}</span>
                              </div>
                            )}
                          </div>
                          
                          {edu.courses && edu.courses.length > 0 && (
                            <div className="mt-4 pt-4 border-t dark:border-gray-700">
                              <h3 className="font-semibold mb-3 text-primary dark:text-white flex items-center">
                                <BookOpen size={18} className="text-accent mr-2" />
                                {t('section.keyCourses')}
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {edu.courses.map((course, i) => (
                                  <div 
                                    key={i}
                                    className="flex items-center text-gray-600 dark:text-gray-300 group-hover:translate-x-1 transition-transform"
                                  >
                                    <span className="w-2 h-2 bg-accent rounded-full mr-2 flex-shrink-0"></span>
                                    <span>{course}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Additional education info */}
                <div className="card p-6">
                  <h3 className="text-xl font-bold mb-4 text-primary dark:text-white">{t('section.continuingEducation')}</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {t('education.continuingEducation.desc')}
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="p-2 rounded-full bg-primary-50 dark:bg-primary-700 text-accent mr-3 mt-1">
                        <Award size={16} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-primary dark:text-white">{t('education.onlineCertifications')}</h4>
                        <p className="text-gray-600 dark:text-gray-300">{t('education.onlineCertifications.desc')}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="p-2 rounded-full bg-primary-50 dark:bg-primary-700 text-purple-500 mr-3 mt-1">
                        <BookOpen size={16} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-primary dark:text-white">{t('education.technicalWorkshops')}</h4>
                        <p className="text-gray-600 dark:text-gray-300">{t('education.technicalWorkshops.desc')}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t dark:border-gray-700 text-center">
                    <Link to="/about" className="btn btn-primary inline-flex items-center gap-2 group">
                      <span>{t('section.viewProfile')}</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}