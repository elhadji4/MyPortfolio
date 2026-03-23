import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Save, Image, Quote } from 'lucide-react';
import { fetchTestimonials, addTestimonial, updateTestimonial } from '../../lib/supabase';
import LoadingSpinner from '../LoadingSpinner';

type TestimonialFormData = {
  quote: string;
  author: string;
  role: string;
  image: string;
  approved?: boolean;
};

type TestimonialFormProps = {
  isEditing?: boolean;
  onSuccess: () => void;
  isAdmin?: boolean;
};

export default function TestimonialForm({ isEditing = false, onSuccess, isAdmin = true }: TestimonialFormProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<TestimonialFormData>({
    defaultValues: {
      approved: isAdmin ? true : false
    }
  });
  
  const imageUrl = watch('image');

  useEffect(() => {
    if (isEditing && id) {
      const loadTestimonial = async () => {
        try {
          setLoading(true);
          console.log('TestimonialForm: Loading testimonial with ID:', id);
          const { data, error } = await fetchTestimonials();
          
          if (error) {
            console.error('TestimonialForm: Error loading testimonials:', error);
            throw new Error(error.message);
          }
          
          const testimonial = data?.find(t => t.id === id);
          if (!testimonial) {
            console.warn('TestimonialForm: Testimonial not found with ID:', id);
            navigate('/admin/testimonials');
            return;
          }
          
          console.log('TestimonialForm: Testimonial loaded successfully:', testimonial);
          
          reset({
            quote: testimonial.quote,
            author: testimonial.author,
            role: testimonial.role,
            image: testimonial.image,
            approved: testimonial.approved
          });
          
          setPreviewImage(testimonial.image);
        } catch (err) {
          console.error('Error loading testimonial:', err);
          setError('Failed to load testimonial');
        } finally {
          setLoading(false);
        }
      };
      
      loadTestimonial();
    }
  }, [isEditing, id, reset, navigate]);

  useEffect(() => {
    if (imageUrl) {
      setPreviewImage(imageUrl);
    }
  }, [imageUrl]);

  const onSubmit = async (data: TestimonialFormData) => {
    try {
      setSaving(true);
      setError(null);
      
      console.log('TestimonialForm: Submitting testimonial data:', data);
      
      // If not admin, set approved to false
      if (!isAdmin) {
        data.approved = false;
      }
      
      if (isEditing && id) {
        console.log('TestimonialForm: Updating testimonial with ID:', id);
        const { error } = await updateTestimonial(id, data);
        if (error) {
          console.error('TestimonialForm: Error updating testimonial:', error);
          throw new Error(error.message);
        }
        console.log('TestimonialForm: Testimonial updated successfully');
        onSuccess();
      } else {
        console.log('TestimonialForm: Adding new testimonial');
        const { error } = await addTestimonial(data);
        if (error) {
          console.error('TestimonialForm: Error adding testimonial:', error);
          throw new Error(error.message);
        }
        console.log('TestimonialForm: Testimonial added successfully');

        if (!isAdmin) {
          setSuccess('Thank you for your testimonial! It will be reviewed before being published.');
          reset({
            quote: '',
            author: '',
            role: '',
            image: '',
            approved: false
          });
          setPreviewImage(null);
          // Call onSuccess to trigger refresh
          onSuccess();
        } else {
          onSuccess();
        }
      }
    } catch (err) {
      console.error('Error saving testimonial:', err);
      setError('Failed to save testimonial: ' + (err instanceof Error ? err.message : String(err)));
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
    <div className={`bg-white dark:bg-primary rounded-xl shadow-md p-6 ${!isAdmin ? 'max-w-2xl mx-auto' : ''}`}>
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
      
      {!isAdmin && !isEditing && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2 text-primary dark:text-white">Share Your Experience</h2>
          <p className="text-gray-600 dark:text-gray-300">
            I'd love to hear about your experience working with me. Your testimonial will be reviewed before being published.
          </p>
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label htmlFor="quote" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Testimonial *
          </label>
          <div className="relative">
            <div className="absolute top-3 left-3">
              <Quote size={18} className="text-gray-400 dark:text-gray-600" />
            </div>
            <textarea
              id="quote"
              rows={4}
              {...register('quote', { required: 'Testimonial is required' })}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
              placeholder="Share your experience working with me..."
            ></textarea>
          </div>
          {errors.quote && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.quote.message}</p>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Your Name *
            </label>
            <input
              id="author"
              type="text"
              {...register('author', { required: 'Name is required' })}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
              placeholder="John Doe"
            />
            {errors.author && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.author.message}</p>
            )}
          </div>
          
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Your Role/Company *
            </label>
            <input
              id="role"
              type="text"
              {...register('role', { required: 'Role is required' })}
              className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
              placeholder="CEO at Example Company"
            />
            {errors.role && ( <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.role.message}</p>
            )}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Your Photo
          </label>
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              {previewImage ? (
                <img 
                  src={previewImage} 
                  alt="Profile preview" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image size={36} className="text-gray-400 dark:text-gray-600" />
              )}
            </div>
            <div className="flex-1 space-y-4 w-full">
              <div>
                <label htmlFor="image" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Image URL
                </label>
                <input
                  id="image"
                  type="url"
                  {...register('image')}
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="https://example.com/your-photo.jpg"
                />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  You can use images from services like Unsplash or any other image hosting service.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setValue('image', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Profile 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('image', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Profile 2
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('image', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300')}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-sm transition-colors"
                  >
                    Profile 3
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {isAdmin && (
          <div className="flex items-center">
            <input
              id="approved"
              type="checkbox"
              {...register('approved')}
              className="h-4 w-4 text-accent focus:ring-accent border-gray-300 dark:border-gray-700 rounded"
            />
            <label htmlFor="approved" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
              Approve this testimonial (will be displayed publicly)
            </label>
          </div>
        )}
        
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
                Submitting...
              </>
            ) : (
              <>
                <Save size={18} className="mr-2" />
                {isAdmin ? (isEditing ? 'Update Testimonial' : 'Add Testimonial') : 'Submit Testimonial'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}