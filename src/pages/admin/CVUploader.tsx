import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Save, FileText, Upload, Download, Trash2, BookOpen } from 'lucide-react';
import { fetchProfile, updateProfile } from '../../lib/supabase';
import { supabase } from '../../lib/supabase';
import LoadingSpinner from '../../components/LoadingSpinner';

type CVFormData = {
  cv_url: string;
};

export default function CVUploader() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<CVFormData>({
    defaultValues: {
      cv_url: ''
    }
  });
  
  const cvUrl = watch('cv_url');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        console.log("CVUploader: Loading profile data...");
        const { data, error } = await fetchProfile();
        
        if (error) {
          console.error("CVUploader: Error loading profile:", error);
          throw new Error(error.message);
        }
        
        console.log("CVUploader: Profile data loaded:", data);
        
        if (data && data.cv_url) {
          reset({ cv_url: data.cv_url });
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

  const onSubmit = async (data: CVFormData) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      console.log("CVUploader: Submitting form data:", data);
      
      // Get current profile data
      const { data: currentProfile } = await fetchProfile();
      
      // Update only the cv_url field
      const profileData = {
        ...currentProfile,
        cv_url: data.cv_url
      };
      
      // Update profile with new CV URL
      const { error } = await updateProfile(profileData);
      
      if (error) {
        console.error("CVUploader: Error updating profile:", error);
        throw new Error(error.message);
      }
      
      console.log("CVUploader: CV URL updated successfully");
      setSuccess('CV URL updated successfully');
    } catch (err: any) {
      console.error('Error updating CV URL:', err);
      setError('Failed to update CV URL: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const clearCV = () => {
    if (window.confirm('Are you sure you want to remove your CV?')) {
      setValue('cv_url', '');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Check file size (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds the 5MB limit');
      return;
    }

    // Check file type
    if (file.type !== 'application/pdf' && 
        file.type !== 'application/msword' && 
        file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      setError('Only PDF and Word documents are allowed');
      return;
    }

    try {
      setUploadingFile(true);
      setError(null);
      
      // Create a unique file name
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `cvs/${fileName}`;
      
      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (error) {
        throw new Error(error.message);
      }
      
      // Get public URL for the uploaded file
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);
      
      console.log('File uploaded successfully:', publicUrl);
      
      // Set the URL in the form
      setValue('cv_url', publicUrl);
      setSuccess('CV file uploaded successfully');
      
    } catch (err: any) {
      console.error('Error uploading file:', err);
      setError('Failed to upload file: ' + (err.message || ''));
    } finally {
      setUploadingFile(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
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
        <h1 className="text-3xl font-bold text-primary dark:text-white">CV Management</h1>
      </div>
      
      <p className="text-gray-600 dark:text-gray-300 mb-6">
        Upload your CV to make it available for download on your About Me page. You can provide a direct URL or upload a file from your computer.
      </p>
      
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
      
      <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold mb-6 text-primary dark:text-white">Upload CV File</h2>
        
        <div className="mb-8">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-primary-light/50 transition-colors" onClick={triggerFileInput}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.doc,.docx"
              className="hidden"
            />
            <FileText size={48} className="text-gray-400 dark:text-gray-600 mb-4" />
            <p className="text-gray-600 dark:text-gray-300 text-center mb-2">Click to upload your CV file</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm text-center">PDF or Word documents up to 5MB</p>
            
            {uploadingFile && (
              <div className="mt-4 flex items-center">
                <LoadingSpinner size="small" />
                <span className="ml-2 text-gray-600 dark:text-gray-300">Uploading...</span>
              </div>
            )}
          </div>
          
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={triggerFileInput}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
            >
              <Upload size={18} className="mr-2" />
              Upload CV File
            </button>
          </div>
        </div>
        
        <h2 className="text-xl font-bold mb-6 text-primary dark:text-white">Or Provide CV URL</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="cv_url" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              CV URL
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FileText size={18} className="text-gray-400 dark:text-gray-600" />
              </div>
              <input
                id="cv_url"
                type="url"
                {...register('cv_url', { 
                  pattern: {
                    value: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
                    message: 'Please enter a valid URL'
                  }
                })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                placeholder="https://example.com/your-cv.pdf"
              />
            </div>
            {errors.cv_url && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.cv_url.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Enter the URL to your CV file (PDF recommended). You can use services like Google Drive, Dropbox, or any file hosting service.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4">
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
                  Save CV URL
                </>
              )}
            </button>
            
            {cvUrl && (
              <>
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-primary-light hover:bg-gray-50 dark:hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
                >
                  <Download size={18} className="mr-2" />
                  Preview CV
                </a>
                
                <button
                  type="button"
                  onClick={clearCV}
                  className="inline-flex items-center px-4 py-2 border border-red-300 dark:border-red-700 rounded-md shadow-sm text-sm font-medium text-red-700 dark:text-red-300 bg-white dark:bg-primary-light hover:bg-red-50 dark:hover:bg-red-900/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <Trash2 size={18} className="mr-2" />
                  Remove CV
                </button>
              </>
            )}
          </div>
        </form>
      </div>
      
      <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">Tips for CV Uploads</h2>
        <ul className="space-y-3 text-gray-600 dark:text-gray-300">
          <li className="flex items-start">
            <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mt-0.5">
              <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
            </div>
            <span className="ml-2">Use PDF format for best compatibility across devices</span>
          </li>
          <li className="flex items-start">
            <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mt-0.5">
              <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
            </div>
            <span className="ml-2">Keep your CV file size under 5MB for faster loading</span>
          </li>
          <li className="flex items-start">
            <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mt-0.5">
              <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
            </div>
            <span className="ml-2">Make sure your CV is up-to-date before uploading</span>
          </li>
          <li className="flex items-start">
            <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mt-0.5">
              <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
            </div>
            <span className="ml-2">Include relevant skills and experiences that match your portfolio content</span>
          </li>
        </ul>
      </div>
    </div>
  );
}