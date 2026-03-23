import { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type ImageUploaderProps = {
  onImageUploaded: (url: string) => void;
  currentImageUrl?: string;
};

export default function ImageUploader({ onImageUploaded, currentImageUrl }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Check file size (limit to 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('La taille du fichier dépasse la limite de 2 Mo');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Seuls les fichiers image sont autorisés');
      return;
    }

    try {
      setError(null);
      setUploading(true);
      setUploadSuccess(false);

      // Convert the file to base64 for storage
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          const base64String = event.target.result.toString();
          
          // Set the preview
          setPreview(base64String);
          
          // Pass the base64 string to the parent component
          onImageUploaded(base64String);
          setUploadSuccess(true);
        }
      };
      
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error('Error handling image:', err);
      setError(err.message || 'Erreur lors du traitement de l\'image');
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <div 
        className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-primary-light/50 transition-colors"
        onClick={triggerFileInput}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
        
        {preview ? (
          <div className="relative w-full max-w-xs mx-auto">
            <img 
              src={preview} 
              alt="Aperçu" 
              className="w-full h-auto rounded-lg object-cover max-h-64"
            />
            {uploadSuccess && (
              <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full">
                <Check size={16} />
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-full mb-3">
              <ImageIcon size={24} className="text-gray-500 dark:text-gray-400" />
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-center mb-2">Cliquez pour télécharger une image</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm text-center">PNG, JPG, GIF jusqu'à 2MB</p>
          </>
        )}
        
        {uploading && (
          <div className="mt-4 flex items-center">
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-accent mr-2"></div>
            <span className="text-gray-600 dark:text-gray-300">Téléchargement...</span>
          </div>
        )}
      </div>
      
      {error && (
        <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-300 p-3 rounded-md text-sm">
          {error}
        </div>
      )}
      
      <div className="flex justify-center">
        <button
          type="button"
          onClick={triggerFileInput}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
          disabled={uploading}
        >
          <Upload size={18} className="mr-2" />
          {preview ? 'Changer l\'image' : 'Télécharger une image'}
        </button>
      </div>
    </div>
  );
}