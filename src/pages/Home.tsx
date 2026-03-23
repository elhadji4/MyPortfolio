import { 
  Github, 
  Linkedin, 
  Mail, 
  Database, 
  Brain, 
  BarChart, 
  Code2, 
  ChevronDown, 
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useProfile, useProjects } from '../hooks/useQueries';
import CertificationsSection from '../components/CertificationsSection';
import TestimonialsSection from '../components/TestimonialsSection';
import QuickFactsSection from '../components/QuickFactsSection';
import SkeletonHero from '../components/SkeletonHero';
import SkeletonCard from '../components/SkeletonCard';
import OptimizedImage from '../components/OptimizedImage';

export default function Home() {
  const { t } = useLanguage();
  
  const defaultProfile = {
    name: 'Nahim Hadji',
    tagline: 'Contemplative coder and analyst. Inspired by tough problems.',
    bio: 'Hello! I\'m Nahim, a passionate Data Scientist based in Paris, France. With a strong foundation in mathematics and computer science, I specialize in turning complex data into actionable insights.',
    location: 'Paris, France',
    email: 'elhadji4@live.com',
    github: 'https://github.com/elhadji4',
    linkedin: 'https://www.linkedin.com/in/nahim-hadji-bin-masudi-597479187/',
    avatar: 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=800',
    quick_facts: {
      location: 'Paris, France',
      experience: '5+ Years Coding Experience',
      education: 'Master\'s in Data Science',
      coffee: 'Coffee Enthusiast',
      languages: 'Speaks 3 Languages'
    }
  };

  const defaultProjects = [
    {
      title: t('projects.covid.title'),
      description: t('projects.covid.desc'),
      image: "https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=800",
      tech: ["Python", "SQL", "Pandas"],
    },
    {
      title: t('projects.routes.title'),
      description: t('projects.routes.desc'),
      image: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800",
      tech: ["Python", "NetworkX", "Data Analysis"],
    },
    {
      title: t('projects.grid.title'),
      description: t('projects.grid.desc'),
      image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=800",
      tech: ["Python", "Optimization", "Technical Writing"],
    }
  ];

  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: projects, isLoading: projectsLoading } = useProjects();

  const profileData = profile || defaultProfile;
  const projectsData = projects || defaultProjects;

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-dark transition-colors">
      {/* Hero Section */}
      <header 
        className="min-h-screen relative bg-cover bg-center bg-no-repeat overflow-hidden"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=80&w=2000")',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/80 to-primary-800/70 backdrop-blur-sm z-10"></div>
        <div className="container mx-auto px-6 py-20 relative z-20 flex flex-col md:flex-row items-center justify-center min-h-screen gap-12">
          {profileLoading ? (
            <SkeletonHero />
          ) : (
            <>
              <div className="relative animate-float">
                <div className="w-80 h-80 rounded-full overflow-hidden shadow-2xl animate-fade-up border-4 border-white/20 relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-accent/40 to-purple-500/40 mix-blend-overlay"></div>
                  <OptimizedImage
                    src={profileData.avatar}
                    alt={profileData.name}
                    className="w-full h-full object-cover"
                    width={320}
                    height={320}
                    eager
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-accent rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-primary-800">
                  <Code2 size={36} className="text-white" />
                </div>
              </div>
              <div className="md:ml-12 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start mb-4">
                  <BookOpen size={36} className="text-accent mr-3" />
                  <h1 className="text-4xl md:text-6xl font-bold animate-fade-up animate-delay-100 text-white">
                    {profileData.name}
                  </h1>
                </div>
                <div className="mb-8 inline-block">
                  <p className="text-xl md:text-2xl mb-2 font-light italic animate-fade-up animate-delay-200 max-w-2xl text-gray-200">
                    "{profileData.tagline || t('hero.tagline')}"
                  </p>
                  <div className="h-1 w-32 bg-gradient-to-r from-accent via-purple-500 to-pink-500 rounded-full mx-auto md:mx-0"></div>
                </div>
                <div className="flex justify-center md:justify-start space-x-6 animate-fade-up animate-delay-300">
                  <a
                    href={profileData.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors hover:scale-110 transform duration-200 group"
                  >
                    <Github size={24} className="text-white group-hover:text-accent" />
                  </a>
                  <a
                    href={profileData.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors hover:scale-110 transform duration-200 group"
                  >
                    <Linkedin size={24} className="text-white group-hover:text-accent" />
                  </a>
                  <a
                    href={`mailto:${profileData.email}`}
                    className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors hover:scale-110 transform duration-200 group"
                  >
                    <Mail size={24} className="text-white group-hover:text-accent" />
                  </a>
                </div>
                <div className="mt-8">
                  <Link
                    to="/about"
                    className="btn btn-primary inline-flex items-center gap-2 group"
                  >
                    <span>{t('hero.learnMore')}</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
          <a href="#quick-facts" className="text-white/80 hover:text-white">
            <ChevronDown size={36} />
          </a>
        </div>
      </header>

      {/* Quick Facts Section */}
      <section id="quick-facts" className="py-12 bg-white dark:bg-primary shadow-md relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
        {profileData.quick_facts && <QuickFactsSection facts={profileData.quick_facts} />}
      </section>

      {/* Interest Areas Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-50/50 to-primary-100/50 dark:from-primary-900/50 dark:to-primary-800/50 -z-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <h2 className="section-title">
            {t('section.interests')}
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="card p-8 hover:translate-y-[-5px] group">
              <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-6 group-hover:bg-blue-200 dark:group-hover:bg-blue-800/50 transition-colors">
                <Database className="w-8 h-8 text-accent group-hover:text-accent-dark transition-colors" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-primary dark:text-white group-hover:text-accent dark:group-hover:text-accent-light transition-colors">
                {t('interest.dataAnalysis')}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {t('interest.dataAnalysis.desc')}
              </p>
            </div>
            <div className="card p-8 hover:translate-y-[-5px] group">
              <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-6 group-hover:bg-purple-200 dark:group-hover:bg-purple-800/50 transition-colors">
                <Brain className="w-8 h-8 text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-primary dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                {t('interest.machineLearning')}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {t('interest.machineLearning.desc')}
              </p>
            </div>
            <div className="card p-8 hover:translate-y-[-5px] group">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-6 group-hover:bg-green-200 dark:group-hover:bg-green-800/50 transition-colors">
                <BarChart className="w-8 h-8 text-green-600 dark:text-green-400 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-primary dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                {t('interest.dataViz')}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {t('interest.dataViz.desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Projects Section */}
      <section className="py-20 bg-gradient-to-b from-primary-100 to-white dark:from-primary-800 dark:to-primary">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold text-primary dark:text-white animate-fade-up relative">
              {t('section.projects')}
              <span className="absolute -bottom-2 left-0 w-20 h-1 bg-accent rounded-full"></span>
            </h2>
            <Link 
              to="/projects"
              className="text-accent hover:text-accent-dark font-medium flex items-center gap-2 animate-fade-up group"
            >
              {t('projects.viewAll')}
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          {projectsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {[1, 2, 3].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {projectsData.slice(0, 3).map((project, index) => (
                <div
                  key={project.id || index}
                  className="card overflow-hidden group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative overflow-hidden h-48">
                    <OptimizedImage
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      width={400}
                      height={192}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                      <div className="p-4 w-full">
                        <div className="flex flex-wrap gap-2">
                          {project.tech && project.tech.map((tech, i) => (
                            <span
                              key={i}
                              className="badge badge-blue"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-primary dark:text-white group-hover:text-accent dark:group-hover:text-accent-light transition-colors">{project.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">{project.description}</p>
                    <Link
                      to={`/projects#${project.id || index}`}
                      className="inline-flex items-center text-accent hover:text-accent-dark font-medium group"
                    >
                      <span>{t('projects.viewDetails')}</span>
                      <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="text-center mt-12">
            <Link
              to="/projects"
              className="btn btn-primary inline-flex items-center gap-2 group"
            >
              {t('projects.seeMore')}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Certifications Section */}
      <CertificationsSection />

      {/* Testimonials Section */}
      <TestimonialsSection />

      {/* Location Section */}
      <section className="py-20 bg-white dark:bg-primary relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
        <div className="container mx-auto px-6 relative z-10">
          <h2 className="section-title">
            {t('section.location')}
          </h2>
          <div className="max-w-4xl mx-auto rounded-xl overflow-hidden shadow-lg animate-fade-up">
            <div className="p-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d83998.95410694685!2d2.2646322749080095!3d48.85893843540942!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66e1f06e2b70f%3A0x40b82c3688c9460!2sParis%2C%20France!5e0!3m2!1sen!2sus!4v1709932149407!5m2!1sen!2sus"
                width="100%"
                height="450"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="My Location"
                className="w-full"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary dark:bg-primary-dark text-white py-12 relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-6 md:mb-0">
              <BookOpen size={32} className="text-accent mr-3" />
              <h3 className="text-xl font-bold">Nahim Hadji</h3>
            </div>
            <div className="flex space-x-6">
              <a
                href={profileData.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors hover:scale-110 transform duration-200 group"
              >
                <Github size={20} className="text-white group-hover:text-accent" />
              </a>
              <a
                href={profileData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors hover:scale-110 transform duration-200 group"
              >
                <Linkedin size={20} className="text-white group-hover:text-accent" />
              </a>
              <a
                href={`mailto:${profileData.email}`}
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors hover:scale-110 transform duration-200 group"
              >
                <Mail size={20} className="text-white group-hover:text-accent" />
              </a>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center">
            <p className="text-gray-400">{t('footer.rights')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}