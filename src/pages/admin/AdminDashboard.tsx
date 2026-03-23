import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, GraduationCap, Code, User, ArrowRight, Edit, Save, BookOpen, Eye, Home, List } from 'lucide-react';
import { fetchProjects, fetchSkills, fetchEducation, fetchProfile, updateProfile } from '../../lib/supabase';
import { useForm } from 'react-hook-form';
import LoadingSpinner from '../../components/LoadingSpinner';

type ProfileFormData = {
  name: string;
  tagline: string;
  email: string;
  location: string;
  avatar: string;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    skills: 0,
    education: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormData>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const [projectsRes, skillsRes, educationRes, profileRes] = await Promise.all([
          fetchProjects(),
          fetchSkills(),
          fetchEducation(),
          fetchProfile()
        ]);
        
        if (projectsRes.error) throw new Error(projectsRes.error.message);
        if (skillsRes.error) throw new Error(skillsRes.error.message);
        if (educationRes.error) throw new Error(educationRes.error.message);
        
        setStats({
          projects: projectsRes.data?.length || 0,
          skills: skillsRes.data?.length || 0,
          education: educationRes.data?.length || 0,
        });
        
        if (profileRes.data) {
          setProfile(profileRes.data);
          reset({
            name: profileRes.data.name,
            tagline: profileRes.data.tagline,
            email: profileRes.data.email,
            location: profileRes.data.location,
            avatar: profileRes.data.avatar
          });
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [reset]);

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      setSavingProfile(true);
      setProfileError(null);
      setProfileSuccess(null);
      
      // Preserve other profile fields that aren't in the quick edit form
      const updatedProfile = {
        ...profile,
        ...data
      };
      
      const { error } = await updateProfile(updatedProfile);
      
      if (error) throw new Error(error.message);
      
      setProfile(updatedProfile);
      setProfileSuccess('Profil mis à jour avec succès');
      setEditingProfile(false);
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setProfileError('Échec de la mise à jour du profil: ' + (err.message || ''));
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-200 p-6 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Erreur</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center mb-8">
        <BookOpen size={32} className="text-accent mr-3" />
        <h1 className="text-3xl font-bold text-primary dark:text-white">Tableau de bord</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 mr-4">
              <Home size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Page d'accueil</p>
              <h3 className="text-2xl font-bold text-primary dark:text-white">1</h3>
            </div>
          </div>
          <Link 
            to="/admin/main-page" 
            className="mt-4 inline-flex items-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            Gérer la page d'accueil
            <ArrowRight size={16} className="ml-1" />
          </Link>
        </div>
        
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 mr-4">
              <List size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Quick Facts</p>
              <h3 className="text-2xl font-bold text-primary dark:text-white">5</h3>
            </div>
          </div>
          <Link 
            to="/admin/quick-facts" 
            className="mt-4 inline-flex items-center text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
          >
            Gérer les quick facts
            <ArrowRight size={16} className="ml-1" />
          </Link>
        </div>
        
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 mr-4">
              <Briefcase size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Projets</p>
              <h3 className="text-2xl font-bold text-primary dark:text-white">{stats.projects}</h3>
            </div>
          </div>
          <Link 
            to="/admin/projects" 
            className="mt-4 inline-flex items-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            Gérer les projets
            <ArrowRight size={16} className="ml-1" />
          </Link>
        </div>
        
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 mr-4">
              <Code size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Compétences</p>
              <h3 className="text-2xl font-bold text-primary dark:text-white">{stats.skills}</h3>
            </div>
          </div>
          <Link 
            to="/admin/skills" 
            className="mt-4 inline-flex items-center text-sm text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300"
          >
            Gérer les compétences
            <ArrowRight size={16} className="ml-1" />
          </Link>
        </div>
        
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 mr-4">
              <GraduationCap size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Formation</p>
              <h3 className="text-2xl font-bold text-primary dark:text-white">{stats.education}</h3>
            </div>
          </div>
          <Link 
            to="/admin/education" 
            className="mt-4 inline-flex items-center text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
          >
            Gérer la formation
            <ArrowRight size={16} className="ml-1" />
          </Link>
        </div>
      </div>
      
      {/* Profile Quick Edit Section */}
      <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 mr-4">
              <User size={24} />
            </div>
            <h2 className="text-xl font-bold text-primary dark:text-white">Informations du Profil</h2>
          </div>
          
          {!editingProfile && (
            <button
              onClick={() => setEditingProfile(true)}
              className="inline-flex items-center px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Edit size={16} className="mr-1" />
              Modifier
            </button>
          )}
        </div>
        
        {profileSuccess && (
          <div className="bg-green-50 dark:bg-green-900/50 text-green-600 dark:text-green-200 p-3 rounded-lg mb-4">
            {profileSuccess}
          </div>
        )}
        
        {profileError && (
          <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-200 p-3 rounded-lg mb-4">
            {profileError}
          </div>
        )}
        
        {editingProfile ? (
          <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quick-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nom
                </label>
                <input
                  id="quick-name"
                  type="text"
                  {...register('name', { required: 'Le nom est requis' })}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="quick-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  id="quick-email"
                  type="email"
                  {...register('email', { required: 'L\'email est requis' })}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email.message}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="quick-location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Localisation
                </label>
                <input
                  id="quick-location"
                  type="text"
                  {...register('location')}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                />
              </div>
              
              <div>
                <label htmlFor="quick-tagline" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Slogan
                </label>
                <input
                  id="quick-tagline"
                  type="text"
                  {...register('tagline')}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-primary-light hover:bg-gray-50 dark:hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {savingProfile ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save size={16} className="mr-2" />
                    Enregistrer
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {profile ? (
              <div className="flex flex-col md:flex-row gap-6">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                  {profile.avatar ? (
                    <img 
                      src={profile.avatar} 
                      alt={profile.name}
                      className="w-full h-full object-cover"
                      key={Date.now()} // Force re-render of image
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User size={32} className="text-gray-400 dark:text-gray-600" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-primary dark:text-white mb-1">{profile.name}</h3>
                  <p className="text-gray-600 dark:text-gray-300 italic mb-3">{profile.tagline}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Email:</span> {profile.email}
                    </div>
                    {profile.location && (
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-medium">Localisation:</span> {profile.location}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-300">
                Aucune information de profil disponible. Cliquez sur "Modifier" pour ajouter vos informations.
              </p>
            )}
            
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <Link 
                to="/admin/profile" 
                className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
              >
                Modifier le profil complet
              </Link>
            </div>
          </div>
        )}
      </div>
      
      {/* Quick Links Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold mb-4 text-primary dark:text-white">Liens rapides</h3>
          <div className="space-y-3">
            <Link 
              to="/admin/main-page" 
              className="flex items-center text-gray-700 dark:text-gray-300 hover:text-accent dark:hover:text-accent"
            >
              <ArrowRight size={16} className="mr-2" />
              Gérer la page d'accueil
            </Link>
            <Link 
              to="/admin/certificates" 
              className="flex items-center text-gray-700 dark:text-gray-300 hover:text-accent dark:hover:text-accent"
            >
              <ArrowRight size={16} className="mr-2" />
              Gérer les certificats
            </Link>
            <Link 
              to="/admin/testimonials" 
              className="flex items-center text-gray-700 dark:text-gray-300 hover:text-accent dark:hover:text-accent"
            >
              <ArrowRight size={16} className="mr-2" />
              Gérer les témoignages
            </Link>
          </div>
        </div>
        
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold mb-4 text-primary dark:text-white">Aperçu du site</h3>
          <div className="space-y-3">
            <a 
              href="/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center text-gray-700 dark:text-gray-300 hover:text-accent dark:hover:text-accent"
            >
              <Eye size={16} className="mr-2" />
              Page d'accueil
            </a>
            <a 
              href="/projects" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center text-gray-700 dark:text-gray-300 hover:text-accent dark:hover:text-accent"
            >
              <Eye size={16} className="mr-2" />
              Projets
            </a>
            <a 
              href="/about" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center text-gray-700 dark:text-gray-300 hover:text-accent dark:hover:text-accent"
            >
              <Eye size={16} className="mr-2" />
              À propos
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}