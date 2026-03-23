import { Code2, Globe, Database, Brain, BarChart, Server, Layers, Languages, Cpu, GitBranch } from 'lucide-react';
import { fetchSkills } from '../lib/supabase';
import { useDataFetching } from '../hooks/useDataFetching';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Skills() {
  // Default skills to display if none are found in the database
  const defaultSkills = [
    {
      name: 'Python',
      level: 90,
      category: 'Technical Skills'
    },
    {
      name: 'SQL',
      level: 85,
      category: 'Technical Skills'
    },
    {
      name: 'Data Analysis',
      level: 90,
      category: 'Technical Skills'
    },
    {
      name: 'Machine Learning',
      level: 80,
      category: 'Technical Skills'
    },
    {
      name: 'French',
      level_text: 'Native',
      category: 'Languages'
    },
    {
      name: 'English',
      level_text: 'Fluent',
      category: 'Languages'
    },
    {
      name: 'Arabic',
      level_text: 'Intermediate',
      category: 'Languages'
    }
  ];

  const { data: skills, loading, error } = useDataFetching(fetchSkills, defaultSkills);

  // Group skills by category
  const groupedSkills: Record<string, any[]> = {};
  skills.forEach(skill => {
    if (!groupedSkills[skill.category]) {
      groupedSkills[skill.category] = [];
    }
    groupedSkills[skill.category].push(skill);
  });

  // Icons for each category
  const categoryIcons: Record<string, React.ReactNode> = {
    'Technical Skills': <Code2 size={32} className="text-blue-600 dark:text-blue-400" />,
    'Languages': <Languages size={32} className="text-green-600 dark:text-green-400" />,
    'Tools & Technologies': <Cpu size={32} className="text-purple-600 dark:text-purple-400" />,
    'Soft Skills': <Brain size={32} className="text-amber-600 dark:text-amber-400" />,
    'Data Science': <Database size={32} className="text-indigo-600 dark:text-indigo-400" />,
    'Machine Learning': <Brain size={32} className="text-red-600 dark:text-red-400" />,
    'Web Development': <Globe size={32} className="text-teal-600 dark:text-teal-400" />,
    'DevOps': <GitBranch size={32} className="text-orange-600 dark:text-orange-400" />,
    'Other': <Layers size={32} className="text-gray-600 dark:text-gray-400" />
  };

  if (error) {
    return (
      <div className="min-h-screen bg-primary-50 dark:bg-primary-dark pt-20 flex items-center justify-center transition-colors">
        <div className="bg-red-50 dark:bg-red-900 text-red-600 dark:text-red-200 p-6 rounded-lg max-w-md">
          <h2 className="text-lg font-semibold mb-2">Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-dark pt-20 transition-colors">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-center mb-6 animate-fade-up text-primary dark:text-white relative inline-block">
          Skills & Expertise
          <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500 rounded-full"></span>
        </h1>
        <p className="text-xl text-center text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto animate-fade-up">
          With a strong foundation in data science and programming, I bring a diverse set of technical and analytical skills to solve complex problems.
        </p>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="large" />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-12">
            {/* Core Competencies */}
            <div className="animate-fade-up">
              <h2 className="text-2xl font-bold mb-8 text-primary dark:text-white text-center relative inline-block">
                Core Competencies
                <span className="absolute -bottom-2 left-0 w-full h-1 bg-accent rounded-full"></span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card p-6 hover:translate-y-[-5px] transition-all duration-300 group">
                  <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-6 group-hover:bg-blue-200 dark:group-hover:bg-blue-800/50 transition-colors mx-auto">
                    <Database size={32} className="text-accent group-hover:text-accent-dark transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-center text-primary dark:text-white group-hover:text-accent transition-colors">Data Analysis</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-center">
                    Extracting meaningful insights from complex datasets using Python, SQL, and statistical methods.
                  </p>
                </div>
                
                <div className="card p-6 hover:translate-y-[-5px] transition-all duration-300 group">
                  <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-6 group-hover:bg-purple-200 dark:group-hover:bg-purple-800/50 transition-colors mx-auto">
                    <Brain size={32} className="text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-center text-primary dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">Machine Learning</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-center">
                    Building predictive models and implementing algorithms to solve real-world problems.
                  </p>
                </div>
                
                <div className="card p-6 hover:translate-y-[-5px] transition-all duration-300 group">
                  <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-6 group-hover:bg-green-200 dark:group-hover:bg-green-800/50 transition-colors mx-auto">
                    <BarChart size={32} className="text-green-600 dark:text-green-400 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-center text-primary dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">Data Visualization</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-center">
                    Creating compelling visual narratives that make complex data accessible and actionable.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Detailed Skills */}
            {Object.entries(groupedSkills).map(([category, categorySkills], index) => (
              <div 
                key={category} 
                className="card p-8 animate-fade-up relative overflow-hidden"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
                <div className="flex items-center mb-6">
                  {categoryIcons[category] || <Layers size={32} className="text-accent" />}
                  <h2 className="text-2xl font-bold ml-4 text-primary dark:text-white">{category}</h2>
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
            
            {/* Certifications & Continuous Learning */}
            <div className="card p-8 animate-fade-up relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-pink-500"></div>
              <h2 className="text-2xl font-bold mb-6 text-primary dark:text-white">Continuous Learning</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                I'm committed to continuous learning and staying updated with the latest technologies and methodologies in data science and machine learning. Some of my recent learning activities include:
              </p>
              
              <ul className="space-y-3">
                <li className="flex items-start group">
                  <div className="flex-shrink-0 h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center mt-0.5 group-hover:bg-accent/30 transition-colors">
                    <span className="text-accent text-sm font-bold">✓</span>
                  </div>
                  <span className="ml-3 text-gray-700 dark:text-gray-300 group-hover:translate-x-1 transition-transform">Completing advanced courses in deep learning and neural networks</span>
                </li>
                <li className="flex items-start group">
                  <div className="flex-shrink-0 h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center mt-0.5 group-hover:bg-accent/30 transition-colors">
                    <span className="text-accent text-sm font-bold">✓</span>
                  </div>
                  <span className="ml-3 text-gray-700 dark:text-gray-300 group-hover:translate-x-1 transition-transform">Participating in Kaggle competitions to apply machine learning techniques to real-world problems</span>
                </li>
                <li className="flex items-start group">
                  <div className="flex-shrink-0 h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center mt-0.5 group-hover:bg-accent/30 transition-colors">
                    <span className="text-accent text-sm font-bold">✓</span>
                  </div>
                  <span className="ml-3 text-gray-700 dark:text-gray-300 group-hover:translate-x-1 transition-transform">Contributing to open-source data science projects</span>
                </li>
                <li className="flex items-start group">
                  <div className="flex-shrink-0 h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center mt-0.5 group-hover:bg-accent/30 transition-colors">
                    <span className="text-accent text-sm font-bold">✓</span>
                  </div>
                  <span className="ml-3 text-gray-700 dark:text-gray-300 group-hover:translate-x-1 transition-transform">Attending workshops and conferences on emerging technologies in AI and data science</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}