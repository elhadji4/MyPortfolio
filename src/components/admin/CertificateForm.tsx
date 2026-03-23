import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Save, Image, Calendar } from 'lucide-react';
import { fetchCertificates, addCertificate, updateCertificate } from '../../lib/supabase';
import LoadingSpinner from '../LoadingSpinner';

type CertificateFormData = {
  title: string;
  issuer: string;
  date: string;
  link?: string;
  badge: string;
  description?: string;
};

type CertificateFormProps = {
  isEditing?: boolean;
  onSuccess: () => void;
};

export default function CertificateForm({ isEditing = false, onSuccess }: CertificateFormProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<CertificateFormData>();
  
  const badgeUrl = watch('badge');

  useEffect(() => {
    if (isEditing && id) {
      const loadCertificate = async () => {
        try {
          setLoading(true);
          console.log('CertificateForm: Loading certificate with ID:', id);
          const { data, error } = await fetchCertificates();
          
          if (error) {
            console.error('CertificateForm: Error loading certificates:', error);
            throw new Error(error.message);
          }
          
          const certificate = data?.find(c => c.id === id);
          if (!certificate) {
            console.warn('CertificateForm: Certificate not found with ID:', id);
            navigate('/admin/certificates');
            return;
          }
          
          console.log('CertificateForm: Certificate loaded successfully:', certificate);
          
          reset({
            title: certificate.title,
            issuer: certificate.issuer,
            date: certificate.date,
            link: certificate.link,
            badge: certificate.badge,
            description: certificate.description,
          });
          
          setPreviewImage(certificate.badge);
        } catch (err) {
          console.error('Error loading certificate:', err);
          setError('Failed to load certificate');
        } finally {
          setLoading(false);
        }
      };
      
      loadCertificate();
    }
  }, [isEditing, id, reset, navigate]);

  useEffect(() => {
    if (badgeUrl) {
      setPreviewImage(badgeUrl);
    }
  }, [badgeUrl]);

  const onSubmit = async (data: CertificateFormData) => {
    try {
      setSaving(true);
      setError(null);
      
      console.log('CertificateForm: Submitting certificate data:', data);
      
      // Create a clean certificate object
      const certificateData = {
        title: data.title,
        issuer: data.issuer,
        date: data.date,
        link: data.link || null,
        badge: data.badge,
        description: data.description || null
      };
      
      if (isEditing && id) {
        console.log('CertificateForm: Updating certificate with ID:', id);
        const { error } = await updateCertificate(id, certificateData);
        if (error) {
          console.error('CertificateForm: Error updating certificate:', error);
          throw new Error(error.message);
        }
        console.log('CertificateForm: Certificate updated successfully');
      } else {
        console.log('CertificateForm: Adding new certificate');
        const { error } = await addCertificate(certificateData);
        if (error) {
          console.error('CertificateForm: Error adding certificate:', error);
          throw new Error(error.message);
        }
        console.log('CertificateForm: Certificate added successfully');
      }
      
      onSuccess();
    } catch (err) {
      console.error('Error saving certificate:', err);
      setError('Failed to save certificate: ' + (err instanceof Error ? err.message : String(err)));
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
    <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-200 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Certificate Title *
          </label>
          <input
            id="title"
            type="text"
            {...register('title', { required: 'Title is required' })}
            className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
            placeholder="Data Science Professional Certificate"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.title.message}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="issuer" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Issuing Organization *
          </label>
          <input
            id="issuer"
            type="text"
            {...register('issuer', { required: 'Issuer is required' })}
            className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
            placeholder="Coursera"
          />
          {errors.issuer && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.issuer.message}</p>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Issue Date *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar size={18} className="text-gray-400 dark:text-gray-600" />
              </div>
              <input
                id="date"
                type="text"
                {...register('date', { required: 'Date is required' })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="2023"
              />
            </div>
            {errors.date && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.date.message}</p>
            )}
          </div>
          
          <div>
            <label htmlFor="link" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Certificate Link
            </label>
            <input
              id="link"
              type="url"
              {...register('link')}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
              placeholder="https://www.example.com/certificate"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Certificate Badge *
          </label>
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              {previewImage ? (
                <img 
                  src={previewImage} 
                  alt="Badge preview" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image size={48} className="text-gray-400 dark:text-gray-600" />
              )}
            </div>
            <div className="flex-1 space-y-4 w-full">
              <div>
                <label htmlFor="badge" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Badge Image URL *
                </label>
                <input
                  id="badge"
                  type="url"
                  {...register('badge', { required: 'Badge image URL is required' })}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="https://example.com/badge.jpg"
                />
                {errors.badge && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.badge.message}</p>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  You can use images from services like Unsplash or any other image hosting service.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setValue('badge', 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&q=80&w=300')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Badge 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('badge', 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=300')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Badge 2
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('badge', 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=300')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Badge 3
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            id="description"
            rows={3}
            {...register('description')}
            className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
            placeholder="Brief description of the certificate and skills acquired..."
          ></textarea>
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
                {isEditing ? 'Update Certificate' : 'Add Certificate'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}