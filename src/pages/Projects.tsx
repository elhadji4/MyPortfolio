import { Github, ExternalLink, ArrowRight } from 'lucide-react';
import { useProjects } from '../hooks/useQueries';
import SkeletonCard from '../components/SkeletonCard';
import OptimizedImage from '../components/OptimizedImage';
import { useLanguage } from '../context/LanguageContext';

export default function Projects() {
  const { t } = useLanguage();
  
  const defaultProjects = [
    {
      title: t('projects.covid.title'),
      description: t('projects.covid.desc'),
      image: "https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=800",
      tech: ["Python", "SQL", "Pandas", "Matplotlib"],
      github: "#",
      demo: "#"
    },
    {
      title: t('projects.routes.title'),
      description: t('projects.routes.desc'),
      image: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800",
      tech: ["Python", "NetworkX", "Data Analysis"],
      github: "#",
      demo: "#"
    },
    {
      title: t('projects.grid.title'),
      description: t('projects.grid.desc'),
      image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=800",
      tech: ["Python", "Optimization", "Report Writing"],
      github: "#",
      demo: "#"
    }
  ];

  const { data: projects, isLoading: loading } = useProjects();
  const projectsData = projects || defaultProjects;

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-dark pt-20 transition-colors">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-center mb-12 animate-fade-up text-primary dark:text-white relative inline-block">
          {t('projects.title')}
          <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500 rounded-full"></span>
        </h1>
        
        {loading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projectsData.map((project, index) => (
              <div
                key={project.id || index}
                className="card overflow-hidden group animate-fade-up"
                style={{ animationDelay: `${index * 100}ms` }}
                id={project.id || `project-${index}`}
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
                  <h3 className="text-xl font-bold mb-2 text-primary dark:text-white group-hover:text-accent transition-colors">{project.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">{project.description}</p>
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-4">
                      {project.github && (
                        <a href={project.github} target="_blank" rel="noopener noreferrer" className="flex items-center text-gray-600 dark:text-gray-300 hover:text-accent group">
                          <Github size={18} className="mr-1" />
                          <span>{t('projects.code')}</span>
                        </a>
                      )}
                      {project.demo && (
                        <a href={project.demo} target="_blank" rel="noopener noreferrer" className="flex items-center text-gray-600 dark:text-gray-300 hover:text-accent group">
                          <ExternalLink size={18} className="mr-1" />
                          <span>{t('projects.demo')}</span>
                        </a>
                      )}
                    </div>
                    <a href={`#${project.id || `project-${index}`}`} className="text-accent hover:text-accent-dark">
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}