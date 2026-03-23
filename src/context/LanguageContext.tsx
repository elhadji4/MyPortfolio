import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

type Language = 'en' | 'fr';

type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
};

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.projects': 'Projects',
    'nav.education': 'Education',
    'nav.skills': 'Skills',
    'nav.about': 'About Me',
    'nav.testimonials': 'Testimonials',
    
    // Hero Section
    'hero.tagline': 'Contemplative coder and analyst. Inspired by tough problems.',
    'hero.learnMore': 'Learn More About Me',
    
    // Quick Facts
    'facts.location': 'Based in Paris, France',
    'facts.experience': '5+ Years Coding Experience',
    'facts.education': 'Master\'s in Data Science',
    'facts.coffee': 'Coffee Enthusiast',
    'facts.languages': 'Speaks 3 Languages',
    
    // Sections
    'section.interests': 'Areas of Interest',
    'section.projects': 'Recent Projects',
    'section.certifications': 'Certifications & Achievements',
    'section.testimonials': 'What People Say',
    'section.about': 'About Me',
    'section.location': 'Where to Find Me',
    'section.skills': 'Skills & Expertise',
    'section.education': 'Education',
    'section.continuingEducation': 'Continuing Education',
    'section.academicJourney': 'Academic Journey',
    'section.keyHighlights': 'Key Highlights',
    'section.programming': 'Programming',
    'section.dataScience': 'Data Science',
    'section.viewAllSkills': 'View all skills',
    'section.viewProfile': 'View My Complete Profile',
    'section.keyCourses': 'Key Courses:',
    
    // Interest Areas
    'interest.dataAnalysis': 'Data Analysis',
    'interest.dataAnalysis.desc': 'Passionate about extracting meaningful insights from complex datasets using Python and SQL.',
    'interest.machineLearning': 'Machine Learning',
    'interest.machineLearning.desc': 'Exploring the frontiers of AI and developing intelligent solutions to real-world problems.',
    'interest.dataViz': 'Data Visualization',
    'interest.dataViz.desc': 'Creating compelling visual narratives that make complex data accessible and actionable.',
    
    // Projects
    'projects.viewAll': 'View All Projects',
    'projects.seeMore': 'See More Projects',
    'projects.viewDetails': 'View Details',
    'projects.covid.title': 'COVID-19 Dashboard',
    'projects.covid.desc': 'Developed an SQL database and Python visualizations for COVID-19 data analysis.',
    'projects.routes.title': 'Explorer Routes Analysis',
    'projects.routes.desc': 'Analyzed complex CSV data to identify optimal paths and patterns in explorer routes.',
    'projects.grid.title': 'Electrical Grid Planning',
    'projects.grid.desc': 'Optimized post-storm electrical grid reconnection planning for cost and coverage.',
    'projects.code': 'Code',
    'projects.demo': 'Demo',
    
    // About Me
    'about.p1': 'Hello! I\'m Nahim, a passionate Data Scientist based in Paris, France. With a strong foundation in mathematics and computer science, I specialize in turning complex data into actionable insights.',
    'about.p2': 'Currently pursuing my Master\'s in Data Science at Université Paris-Saclay, I combine academic excellence with practical experience in machine learning and data analysis.',
    'about.p3': 'When I\'m not coding or analyzing data, you\'ll find me exploring new technologies, contributing to open-source projects, or sharing knowledge with the data science community.',
    'about.biography': 'Biography',
    'about.downloadCV': 'Download CV',
    
    // Education
    'education.master': 'Master\'s in Data Science',
    'education.bachelor': 'Bachelor\'s in Computer Science',
    'education.focus': 'Focus on AI & Machine Learning',
    'education.onlineCertifications': 'Online Certifications',
    'education.onlineCertifications.desc': 'Completed various specialized courses on platforms like Coursera, Udemy, and DataCamp.',
    'education.technicalWorkshops': 'Technical Workshops',
    'education.technicalWorkshops.desc': 'Participated in hands-on workshops focused on advanced data science techniques and tools.',
    'education.continuingEducation.desc': 'Beyond formal education, I\'m committed to continuous learning through online courses, workshops, and self-study to stay current with the latest technologies and methodologies in data science and machine learning.',
    
    // Skills
    'skills.coreCompetencies': 'Core Competencies',
    'skills.dataAnalysis': 'Data Analysis',
    'skills.dataAnalysis.desc': 'Extracting meaningful insights from complex datasets using Python, SQL, and statistical methods.',
    'skills.machineLearning': 'Machine Learning',
    'skills.machineLearning.desc': 'Building predictive models and implementing algorithms to solve real-world problems.',
    'skills.dataVisualization': 'Data Visualization',
    'skills.dataVisualization.desc': 'Creating compelling visual narratives that make complex data accessible and actionable.',
    'skills.continuousLearning': 'Continuous Learning',
    'skills.continuousLearning.desc': 'I\'m committed to continuous learning and staying updated with the latest technologies and methodologies in data science and machine learning. Some of my recent learning activities include:',
    'skills.deepLearning': 'Completing advanced courses in deep learning and neural networks',
    'skills.kaggle': 'Participating in Kaggle competitions to apply machine learning techniques to real-world problems',
    'skills.openSource': 'Contributing to open-source data science projects',
    'skills.workshops': 'Attending workshops and conferences on emerging technologies in AI and data science',
    
    // Footer
    'footer.rights': '© 2024 Nahim Hadji. All rights reserved.',
    
    // Chat Assistant
    'chat.welcome': '👋 Hi! I\'m Nahim\'s portfolio assistant. I can help you learn about his projects, skills, or how to get in touch!',
    'chat.placeholder': 'Type your message...',
    'chat.suggestions': 'Try asking:',
    'chat.suggestion1': 'Tell me about your projects',
    'chat.suggestion2': 'What skills do you have?',
    'chat.suggestion3': 'How can I contact you?',
    'chat.suggestion4': 'What\'s your education background?',
    
    // Projects Page
    'projects.title': 'My Projects',
    
    // Education Page
    'education.title': 'Education',
    'education.courses': 'Key Courses:',
    'education.description': 'My academic journey in computer science and data science has equipped me with a strong foundation in both theoretical knowledge and practical skills.',
    
    // Testimonials Page
    'testimonials.title': 'Testimonials',
    'testimonials.subtitle': 'Here\'s what people are saying about working with me. I\'d love to hear about your experience too!',
    'testimonials.share': 'Share Your Experience',
    'testimonials.hide': 'Hide Form',
    'testimonials.noTestimonials': 'No testimonials yet. Be the first to share your experience!',
    
    // Certifications
    'certifications.viewCertificate': 'View Certificate'
  },
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.projects': 'Projets',
    'nav.education': 'Formation',
    'nav.skills': 'Compétences',
    'nav.about': 'À propos',
    'nav.testimonials': 'Témoignages',
    
    // Hero Section
    'hero.tagline': 'Développeur et analyste contemplatif. Inspiré par les problèmes complexes.',
    'hero.learnMore': 'En savoir plus sur moi',
    
    // Quick Facts
    'facts.location': 'Basé à Paris, France',
    'facts.experience': '5+ ans d\'expérience en programmation',
    'facts.education': 'Master en Data Science',
    'facts.coffee': 'Amateur de café',
    'facts.languages': 'Parle 3 langues',
    
    // Sections
    'section.interests': 'Domaines d\'intérêt',
    'section.projects': 'Projets récents',
    'section.certifications': 'Certifications & Réalisations',
    'section.testimonials': 'Témoignages',
    'section.about': 'À propos de moi',
    'section.location': 'Où me trouver',
    'section.skills': 'Compétences & Expertise',
    'section.education': 'Formation',
    'section.continuingEducation': 'Formation continue',
    'section.academicJourney': 'Parcours académique',
    'section.keyHighlights': 'Points clés',
    'section.programming': 'Programmation',
    'section.dataScience': 'Science des données',
    'section.viewAllSkills': 'Voir toutes les compétences',
    'section.viewProfile': 'Voir mon profil complet',
    'section.keyCourses': 'Cours principaux :',
    
    // Interest Areas
    'interest.dataAnalysis': 'Analyse de données',
    'interest.dataAnalysis.desc': 'Passionné par l\'extraction d\'informations pertinentes à partir de données complexes en utilisant Python et SQL.',
    'interest.machineLearning': 'Machine Learning',
    'interest.machineLearning.desc': 'Exploration des frontières de l\'IA et développement de solutions intelligentes pour résoudre des problèmes concrets.',
    'interest.dataViz': 'Visualisation de données',
    'interest.dataViz.desc': 'Création de narratifs visuels convaincants qui rendent les données complexes accessibles et exploitables.',
    
    // Projects
    'projects.viewAll': 'Voir tous les projets',
    'projects.seeMore': 'Voir plus de projets',
    'projects.viewDetails': 'Voir les détails',
    'projects.covid.title': 'Tableau de bord COVID-19',
    'projects.covid.desc': 'Développement d\'une base de données SQL et visualisations Python pour l\'analyse des données COVID-19.',
    'projects.routes.title': 'Analyse des trajets d\'explorateurs',
    'projects.routes.desc': 'Analyse de données CSV complexes pour identifier les chemins optimaux et les modèles dans les itinéraires d\'explorateurs.',
    'projects.grid.title': 'Planification du réseau électrique',
    'projects.grid.desc': 'Optimisation de la planification de reconnexion du réseau électrique après tempête pour le coût et la couverture.',
    'projects.code': 'Code',
    'projects.demo': 'Démo',
    
    // About Me
    'about.p1': 'Bonjour ! Je suis Nahim, un Data Scientist passionné basé à Paris, France. Avec une solide formation en mathématiques et en informatique, je me spécialise dans la transformation de données complexes en informations exploitables.',
    'about.p2': 'Actuellement en Master Data Science à l\'Université Paris-Saclay, je combine excellence académique et expérience pratique en machine learning et analyse de données.',
    'about.p3': 'Quand je ne code pas ou n\'analyse pas des données, vous me trouverez en train d\'explorer de nouvelles technologies, de contribuer à des projets open-source ou de partager mes connaissances avec la communauté data science.',
    'about.biography': 'Biographie',
    'about.downloadCV': 'Télécharger CV',
    
    // Education
    'education.master': 'Master en Data Science',
    'education.bachelor': 'Licence en Informatique',
    'education.focus': 'Spécialisation en IA & Machine Learning',
    'education.onlineCertifications': 'Certifications en ligne',
    'education.onlineCertifications.desc': 'Suivi de divers cours spécialisés sur des plateformes comme Coursera, Udemy et DataCamp.',
    'education.technicalWorkshops': 'Ateliers techniques',
    'education.technicalWorkshops.desc': 'Participation à des ateliers pratiques axés sur les techniques et outils avancés de data science.',
    'education.continuingEducation.desc': 'Au-delà de la formation académique, je m\'engage dans un apprentissage continu à travers des cours en ligne, des ateliers et de l\'auto-formation pour rester à jour avec les dernières technologies et méthodologies en data science et machine learning.',
    
    // Skills
    'skills.coreCompetencies': 'Compétences principales',
    'skills.dataAnalysis': 'Analyse de données',
    'skills.dataAnalysis.desc': 'Extraction d\'informations pertinentes à partir de données complexes en utilisant Python, SQL et des méthodes statistiques.',
    'skills.machineLearning': 'Machine Learning',
    'skills.machineLearning.desc': 'Construction de modèles prédictifs et implémentation d\'algorithmes pour résoudre des problèmes concrets.',
    'skills.dataVisualization': 'Visualisation de données',
    'skills.dataVisualization.desc': 'Création de narratifs visuels convaincants qui rendent les données complexes accessibles et exploitables.',
    'skills.continuousLearning': 'Apprentissage continu',
    'skills.continuousLearning.desc': 'Je m\'engage à apprendre continuellement et à rester à jour avec les dernières technologies et méthodologies en data science et machine learning. Parmi mes activités d\'apprentissage récentes :',
    'skills.deepLearning': 'Suivi de cours avancés en deep learning et réseaux de neurones',
    'skills.kaggle': 'Participation à des compétitions Kaggle pour appliquer des techniques de machine learning à des problèmes concrets',
    'skills.openSource': 'Contribution à des projets open-source de data science',
    'skills.workshops': 'Participation à des ateliers et conférences sur les technologies émergentes en IA et data science',
    
    // Footer
    'footer.rights': '© 2024 Nahim Hadji. Tous droits réservés.',
    
    // Chat Assistant
    'chat.welcome': '👋 Salut ! Je suis l\'assistant du portfolio de Nahim. Je peux vous aider à découvrir ses projets, compétences, ou comment le contacter !',
    'chat.placeholder': 'Tapez votre message...',
    'chat.suggestions': 'Essayez de demander :',
    'chat.suggestion1': 'Parlez-moi de vos projets',
    'chat.suggestion2': 'Quelles sont vos compétences ?',
    'chat.suggestion3': 'Comment puis-je vous contacter ?',
    'chat.suggestion4': 'Quelle est votre formation ?',
    
    // Projects Page
    'projects.title': 'Mes Projets',
    
    // Education Page
    'education.title': 'Formation',
    'education.courses': 'Cours principaux :',
    'education.description': 'Mon parcours académique en informatique et en science des données m\'a doté d\'une solide base de connaissances théoriques et de compétences pratiques.',
    
    // Testimonials Page
    'testimonials.title': 'Témoignages',
    'testimonials.subtitle': 'Voici ce que les gens disent de leur collaboration avec moi. J\'aimerais aussi connaître votre expérience !',
    'testimonials.share': 'Partagez votre expérience',
    'testimonials.hide': 'Masquer le formulaire',
    'testimonials.noTestimonials': 'Pas encore de témoignages. Soyez le premier à partager votre expérience !',
    
    // Certifications
    'certifications.viewCertificate': 'Voir le certificat'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('fr');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeLanguage = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
          const token = session.access_token;
          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/language-preferences`,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            }
          );

          if (response.ok) {
            const data = await response.json();
            const prefLang = data.language as Language;
            if (prefLang && (prefLang === 'en' || prefLang === 'fr')) {
              setLanguage(prefLang);
              localStorage.setItem('language', prefLang);
              setIsInitialized(true);
              return;
            }
          }
        }
      } catch (error) {
        console.error('Error fetching language preference:', error);
      }

      const savedLanguage = localStorage.getItem('language') as Language;
      if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'fr')) {
        setLanguage(savedLanguage);
      } else {
        const browserLang = navigator.language.split('-')[0];
        if (browserLang === 'en' || browserLang === 'fr') {
          setLanguage(browserLang as Language);
        }
      }
      setIsInitialized(true);
    };

    initializeLanguage();
  }, []);

  const changeLanguage = async (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const token = session.access_token;
        await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/language-preferences`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ language: lang }),
          }
        );
      }
    } catch (error) {
      console.error('Error updating language preference:', error);
    }
  };

  const t = (key: string): string => {
    try {
      const translatedText = translations[language][key as keyof typeof translations[typeof language]];
      if (translatedText) {
        return translatedText;
      }
      // Fallback to English if the key doesn't exist in the current language
      const englishText = translations['en'][key as keyof typeof translations['en']];
      if (englishText) {
        return englishText;
      }
      // If the key doesn't exist in either language, return the key itself
      return key;
    } catch (error) {
      console.error(`Translation error for key: ${key}`, error);
      return key;
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}