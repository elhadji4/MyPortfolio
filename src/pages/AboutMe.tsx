import { User, Mail, MapPin, Github, Linkedin, Calendar, Code, Download } from 'lucide-react';
import { fetchProfile, fetchSkills } from '../lib/supabase';
import { useDataFetching } from '../hooks/useDataFetching';
import LoadingSpinner from '../components/LoadingSpinner';
import { useLanguage } from '../context/LanguageContext';

export default function AboutMe() {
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
    cv_url: '',
    quick_facts: {
      experience: '5+ Years Coding Experience',
      education: 'Master\'s in Data Science',
      coffee: 'Coffee Enthusiast',
      languages: 'Speaks 3 Languages'
    }
  };

  const defaultSkills = [];

  const { data: profile, loading: profileLoading } = useDataFetching(fetchProfile, defaultProfile);
  const { data: skills, loading: skillsLoading } = useDataFetching(fetchSkills, defaultSkills);

  // Group skills by category
  const groupedSkills: Record<string, any[]> = {};
  skills.forEach(skill => {
    if (!groupedSkills[skill.category]) {
      groupedSkills[skill.category] = [];
    }
    groupedSkills[skill.category].push(skill);
  });

  const loading = profileLoading || skillsLoading;

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-50 dark:bg-primary-dark pt-20 flex items-center justify-center transition-colors">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-dark pt-20 transition-colors">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-center mb-12 animate-fade-up text-primary dark:text-white relative inline-block">
          {t('section.about')}
          <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500 rounded-full"></span>
        </h1>
        
        <div className="max-w-6xl mx-auto">
          {/* Profile Section */}
          <div className="card p-8 mb-12 animate-fade-up relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
              <div className="relative flex-shrink-0 animate-float">
                <div className="w-80 h-80 rounded-full overflow-hidden bg-gradient-to-br from-accent/20 to-purple-500/20 p-1">
                  <img 
                    src={profile.avatar} 
                    alt={profile.name}
                    className="w-full h-full object-cover rounded-full"
                    key={Date.now()} // Force re-render of image
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-accent rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-primary">
                  <Code size={32} className="text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-2 text-center md:text-left text-primary dark:text-white">{profile.name}</h2>
                <p className="text-xl text-gray-600 dark:text-gray-300 italic mb-6 text-center md:text-left">{profile.tagline}</p>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                    <div className="p-2 rounded-full bg-primary-50 dark:bg-primary-700 text-accent">
                      <MapPin size={20} />
                    </div>
                    <span>{profile.location}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                    <div className="p-2 rounded-full bg-primary-50 dark:bg-primary-700 text-accent">
                      <Mail size={20} />
                    </div>
                    <a href={`mailto:${profile.email}`} className="hover:text-accent">{profile.email}</a>
                  </div>
                  
                  <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                    <div className="p-2 rounded-full bg-primary-50 dark:bg-primary-700 text-accent">
                      <Calendar size={20} />
                    </div>
                    <span>{profile.quick_facts?.experience || "5+ Years Coding Experience"}</span>
                  </div>
                  
                  {profile.cv_url && (
                    <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                      <div className="p-2 rounded-full bg-primary-50 dark:bg-primary-700 text-accent">
                        <Download size={20} />
                      </div>
                      <a 
                        href={profile.cv_url} 
                        download 
                        className="hover:text-accent font-medium group"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t('about.downloadCV')}
                      </a>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-4 justify-center md:justify-start">
                  <a 
                    href={profile.github} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-3 bg-primary-50 dark:bg-primary-700 hover:bg-primary-100 dark:hover:bg-primary-600 rounded-full transition-colors group"
                    aria-label="GitHub"
                  >
                    <Github size={24} className="text-gray-700 dark:text-gray-300 group-hover:text-accent transition-colors" />
                  </a>
                  <a 
                    href={profile.linkedin} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-3 bg-primary-50 dark:bg-primary-700 hover:bg-primary-100 dark:hover:bg-primary-600 rounded-full transition-colors group"
                    aria-label="LinkedIn"
                  >
                    <Linkedin size={24} className="text-gray-700 dark:text-gray-300 group-hover:text-accent transition-colors" />
                  </a>
                </div>
              </div>
            </div>
            
            <div className="mt-8 border-t dark:border-gray-700 pt-8">
              <h3 className="text-2xl font-bold mb-4 text-primary dark:text-white">{t('about.biography')}</h3>
              <div className="space-y-4 text-gray-700 dark:text-gray-300">
                {profile.bio.split('\n').map((paragraph: string, i: number) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
          
          {/* Skills Section */}
          <div className="space-y-8 animate-fade-up">
            <h2 className="text-3xl font-bold text-center mb-8 text-primary dark:text-white relative inline-block">
              {t('section.skills')}
              <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500 rounded-full"></span>
            </h2>
            
            {Object.entries(groupedSkills).map(([category, categorySkills], index) => (
              <div 
                key={category} 
                className="card p-8 animate-fade-up relative overflow-hidden"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
                <div className="flex items-center mb-6">
                  <div className="p-3 rounded-full bg-primary-50 dark:bg-primary-700 text-accent mr-3">
                    <Code size={24} />
                  </div>
                  <h3 className="text-2xl font-bold text-primary dark:text-white">{category}</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {categorySkills.map((skill, i) => (
                    <div key={skill.id || i} className="space-y-2 group">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-800 dark:text-gray-200 group-hover:text-accent transition-colors">{skill.name}</span>
                        {skill.level && (
                          <span className="text-accent">{skill.level}%</span>
                        )}
                        {skill.level_text && (
                          <span className="text-accent">{skill.level_text}</span>
                        )}
                      </div>
                      
                      {skill.level && (
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-accent to-purple-500 h-2 rounded-full transition-all duration-1000"
                            style={{ width: `${skill.level}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {Object.keys(groupedSkills).length === 0 && (
              <div className="card p-8 text-center">
                <User size={48} className="mx-auto text-gray-400 dark:text-gray-600 mb-4" />
                <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">No skills added yet</h3>
                <p className="text-gray-500 dark:text-gray-400">Skills will appear here once they're added.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}