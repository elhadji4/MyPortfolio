import { useState, useEffect } from 'react';
import { User, Mail, Link2, MapPin, Save, Image } from 'lucide-react';
import { fetchProfile, updateProfile } from '../../lib/supabase';
import { useForm } from 'react-hook-form';
import ImageUploader from '../../components/admin/ImageUploader';

type ProfileFormData = {
  id?: string;
  name: string;
  tagline: string;
  email: string;
  location: string;
  github: string;
  linkedin: string;
  avatar: string;
  bio: string;
};

export default function AdminProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [useUploader, setUseUploader] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ProfileFormData>();
  
  const avatarUrl = watch('avatar');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const { data, error } = await fetchProfile();
        
        if (error) throw new Error(error.message);
        
        if (data) {
          reset(data);
          setPreviewImage(data.avatar);
          setProfileId(data.id);
          console.log("Loaded profile with ID:", data.id);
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

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const { error } = await updateProfile(data);
      
      if (error) throw new Error(error.message);
      
      setSuccess('Profil mis à jour avec succès');
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError('Échec de la mise à jour du profil: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleImageUploaded = (url: string) => {
    setValue('avatar', url);
    setPreviewImage(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-primary dark:text-white">Informations du Profil</h1>
      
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
      
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Photo de Profil
          </label>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-48 h-48 rounded-xl overflow-hidden bg-sky-100 dark:bg-sky-900 flex items-center justify-center">
              {previewImage ? (
                <img 
                  src={previewImage} 
                  alt="Profile preview" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={64} className="text-gray-400 dark:text-gray-600" />
              )}
            </div>
            <div className="flex-1 space-y-4">
              {useUploader ? (
                <ImageUploader 
                  onImageUploaded={handleImageUploaded} 
                  currentImageUrl={previewImage || undefined}
                />
              ) : (
                <>
                  <div>
                    <label htmlFor="avatar" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      URL de l'image
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Image size={18} className="text-gray-400 dark:text-gray-600" />
                      </div>
                      <input
                        id="avatar"
                        type="url"
                        {...register('avatar')}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                        placeholder="https://example.com/your-image.jpg"
                      />
                    </div>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Entrez une URL pour votre photo de profil. Pour de meilleurs résultats, utilisez une image carrée.
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Vous pouvez utiliser des images de services comme Unsplash ou tout autre service d'hébergement d'images.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setValue('avatar', 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=800')}
                        className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                      >
                        Image 1
                      </button>
                      <button
                        type="button"
                        onClick={() => setValue('avatar', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=800')}
                        className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                      >
                        Image 2
                      </button>
                      <button
                        type="button"
                        onClick={() => setValue('avatar', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800')}
                        className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                      >
                        Image 3
                      </button>
                    </div>
                  </div>
                </>
              )}
              
              <div>
                <button
                  type="button"
                  onClick={() => setUseUploader(!useUploader)}
                  className="text-accent hover:text-accent/80 text-sm font-medium"
                >
                  {useUploader ? 'Utiliser une URL d\'image à la place' : 'Télécharger depuis votre ordinateur'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nom Complet
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User size={18} className="text-gray-400 dark:text-gray-600" />
              </div>
              <input
                id="name"
                type="text"
                {...register('name', { required: 'Le nom est requis' })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="Votre nom complet"
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
            )}
          </div>
          
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={18} className="text-gray-400 dark:text-gray-600" />
              </div>
              <input
                id="email"
                type="email"
                {...register('email', { required: 'L\'email est requis' })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="votre.email@example.com"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email.message}</p>
            )}
          </div>
          
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Localisation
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
                placeholder="Ville, Pays"
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="tagline" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Slogan
            </label>
            <input
              id="tagline"
              type="text"
              {...register('tagline')}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
              placeholder="Une courte description de vous-même"
            />
          </div>
          
          <div>
            <label htmlFor="github" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              URL GitHub
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Link2 size={18} className="text-gray-400 dark:text-gray-600" />
              </div>
              <input
                id="github"
                type="url"
                {...register('github')}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="https://github.com/votreutilisateur"
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="linkedin" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              URL LinkedIn
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Link2 size={18} className="text-gray-400 dark:text-gray-600" />
              </div>
              <input
                id="linkedin"
                type="url"
                {...register('linkedin')}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="https://linkedin.com/in/votreutilisateur"
              />
            </div>
          </div>
          
          <div className="md:col-span-2">
            <label htmlFor="bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Biographie
            </label>
            <textarea
              id="bio"
              rows={4}
              {...register('bio')}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
              placeholder="Parlez-nous de vous"
            ></textarea>
          </div>
        </div>
        
        <div className="mt-6">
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
                Enregistrement...
              </>
            ) : (
              <>
                <Save size={18} className="mr-2" />
                Enregistrer les modifications
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}