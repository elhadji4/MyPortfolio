import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, User, MapPin, Briefcase, GraduationCap, Coffee, Globe2, BookOpen } from 'lucide-react';
import { fetchProfile, updateProfile } from '../../lib/supabase';
import LoadingSpinner from '../../components/LoadingSpinner';

type MainPageFormData = {
  name: string;
  tagline: string;
  bio: string;
  location: string;
  experience: string;
  education: string;
  coffee: string;
  languages: string;
  avatar: string;
  github: string;
  linkedin: string;
  email: string;
};

export default function AdminMainPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<MainPageFormData>();
  
  const avatarUrl = watch('avatar');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        console.log("AdminMainPage: Loading profile data...");
        const { data, error } = await fetchProfile();
        
        if (error) {
          console.error("AdminMainPage: Error loading profile:", error);
          throw new Error(error.message);
        }
        
        console.log("AdminMainPage: Profile data loaded:", data);
        
        if (data) {
          // Extract quick facts from profile data
          const quickFacts = data.quick_facts || {
            experience: '5+ Years Coding Experience',
            education: 'Master\'s in Data Science',
            coffee: 'Coffee Enthusiast',
            languages: 'Speaks 3 Languages'
          };
          
          reset({
            name: data.name || '',
            tagline: data.tagline || '',
            bio: data.bio || '',
            location: data.location || 'Paris, France',
            avatar: data.avatar || '',
            github: data.github || '',
            linkedin: data.linkedin || '',
            email: data.email || '',
            experience: quickFacts.experience || '5+ Years Coding Experience',
            education: quickFacts.education || 'Master\'s in Data Science',
            coffee: quickFacts.coffee || 'Coffee Enthusiast',
            languages: quickFacts.languages || 'Speaks 3 Languages'
          });
          
          setPreviewImage(data.avatar);
        }
      } catch (err) {
        console.error('Error loading profile:', err);
        setError('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    
    loadProfile();
  }, [reset]);

  useEffect(() => {
    if (avatarUrl) {
      setPreviewImage(avatarUrl);
    }
  }, [avatarUrl]);

  const onSubmit = async (data: MainPageFormData) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      console.log("AdminMainPage: Submitting form data:", data);
      
      // Store quick facts in profile metadata
      const profileData = {
        name: data.name,
        tagline: data.tagline,
        bio: data.bio,
        location: data.location,
        avatar: data.avatar,
        github: data.github,
        linkedin: data.linkedin,
        email: data.email,
        quick_facts: {
          experience: data.experience,
          education: data.education,
          coffee: data.coffee,
          languages: data.languages
        }
      };
      
      // Update profile with main data
      const { error } = await updateProfile(profileData);
      
      if (error) {
        console.error("AdminMainPage: Error updating profile:", error);
        throw new Error(error.message);
      }
      
      console.log("AdminMainPage: Profile updated successfully");
      setSuccess('Main page information updated successfully');
    } catch (err: any) {
      console.error('Error updating main page info:', err);
      setError('Failed to update main page information: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center mb-8">
        <BookOpen size={32} className="text-accent mr-3" />
        <h1 className="text-3xl font-bold text-primary dark:text-white">Main Page Information</h1>
      </div>
      
      {error && (
        <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-200 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 dark:bg-green-900/50 text-green-600 dark:text-green-200 p-4 rounded-lg mb-6">
          {success}
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-6 text-primary dark:text-white">Hero Section</h2>
          
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                {previewImage ? (
                  <img 
                    src={previewImage} 
                    alt="Profile preview" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={64} className="text-gray-400 dark:text-gray-600 m-auto" />
                )}
              </div>
              
              <div className="flex-1 space-y-4">
                <div>
                  <label htmlFor="avatar" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Profile Image URL
                  </label>
                  <input
                    id="avatar"
                    type="url"
                    {...register('avatar')}
                    className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                    placeholder="https://example.com/your-image.jpg"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    This image appears in the hero section and throughout the site
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setValue('avatar', 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=800')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Profile 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('avatar', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=800')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Profile 2
                  </button>
                </div>
              </div>
            </div>
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Your Name *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User size={18} className="text-gray-400 dark:text-gray-600" />
                </div>
                <input
                  id="name"
                  type="text"
                  {...register('name', { required: 'Name is required' })}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="Your full name"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="tagline" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Tagline
              </label>
              <input
                id="tagline"
                type="text"
                {...register('tagline')}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="Contemplative coder and analyst. Inspired by tough problems."
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                This appears as the quote under your name on the home page
              </p>
            </div>
            
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Biography
              </label>
              <textarea
                id="bio"
                rows={4}
                {...register('bio')}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="Tell visitors about yourself..."
              ></textarea>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                This appears in the About Me section
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-6 text-primary dark:text-white">Contact Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="your.email@example.com"
              />
            </div>
            
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Location
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin size={18} className="text-gray-400 dark:text-gray-600" />
                </div>
                <input
                  id="location"
                  type="text"
                  {...register('location')}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="City, Country"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="github" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                GitHub URL
              </label>
              <input
                id="github"
                type="url"
                {...register('github')}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="https://github.com/yourusername"
              />
            </div>
            
            <div>
              <label htmlFor="linkedin" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                LinkedIn URL
              </label>
              <input
                id="linkedin"
                type="url"
                {...register('linkedin')}
                className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="https://linkedin.com/in/yourusername"
              />
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-6 text-primary dark:text-white">Quick Facts</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="experience" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Experience
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Briefcase size={18} className="text-gray-400 dark:text-gray-600" />
                </div>
                <input
                  id="experience"
                  type="text"
                  {...register('experience')}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="5+ Years Coding Experience"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="education" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Education
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <GraduationCap size={18} className="text-gray-400 dark:text-gray-600" />
                </div>
                <input
                  id="education"
                  type="text"
                  {...register('education')}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="Master's in Data Science"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="coffee" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Coffee
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Coffee size={18} className="text-gray-400 dark:text-gray-600" />
                </div>
                <input
                  id="coffee"
                  type="text"
                  {...register('coffee')}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="Coffee Enthusiast"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="languages" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Languages
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Globe2 size={18} className="text-gray-400 dark:text-gray-600" />
                </div>
                <input
                  id="languages"
                  type="text"
                  {...register('languages')}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="Speaks 3 Languages"
                />
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            <p>These quick facts appear in the section below the hero banner on the home page.</p>
          </div>
        </div>
        
        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <Save size={18} className="mr-2" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}