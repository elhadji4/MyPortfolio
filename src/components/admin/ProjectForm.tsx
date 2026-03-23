import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { X, Plus, Save, Image } from 'lucide-react';
import { fetchProjects, addProject, updateProject } from '../../lib/supabase';

type ProjectFormData = {
  title: string;
  description: string;
  image: string;
  github: string;
  demo: string;
  tech: string[];
};

type ProjectFormProps = {
  isEditing?: boolean;
  onSuccess: () => void;
};

export default function ProjectForm({ isEditing = false, onSuccess }: ProjectFormProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [techInput, setTechInput] = useState('');
  const [techList, setTechList] = useState<string[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ProjectFormData>();
  
  const imageUrl = watch('image');

  useEffect(() => {
    if (isEditing && id) {
      const loadProject = async () => {
        try {
          setLoading(true);
          const { data, error } = await fetchProjects();
          
          if (error) throw new Error(error.message);
          
          const project = data?.find(p => p.id === id);
          if (!project) {
            navigate('/admin/projects');
            return;
          }
          
          reset({
            title: project.title,
            description: project.description,
            image: project.image,
            github: project.github,
            demo: project.demo,
          });
          
          setTechList(project.tech || []);
          setPreviewImage(project.image);
        } catch (err) {
          console.error('Error loading project:', err);
          setError('Failed to load project');
        } finally {
          setLoading(false);
        }
      };
      
      loadProject();
    }
  }, [isEditing, id, reset, navigate]);

  useEffect(() => {
    if (imageUrl) {
      setPreviewImage(imageUrl);
    }
  }, [imageUrl]);

  const addTech = () => {
    if (techInput.trim() && !techList.includes(techInput.trim())) {
      setTechList([...techList, techInput.trim()]);
      setTechInput('');
    }
  };

  const removeTech = (tech: string) => {
    setTechList(techList.filter(t => t !== tech));
  };

  const onSubmit = async (data: ProjectFormData) => {
    try {
      setSaving(true);
      setError(null);
      
      const projectData = {
        ...data,
        tech: techList,
      };
      
      if (isEditing && id) {
        const { error } = await updateProject(id, projectData);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await addProject(projectData);
        if (error) throw new Error(error.message);
      }
      
      onSuccess();
    } catch (err) {
      console.error('Error saving project:', err);
      setError('Failed to save project');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Project Title *
          </label>
          <input
            id="title"
            type="text"
            {...register('title', { required: 'Title is required' })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
            placeholder="My Awesome Project"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            rows={4}
            {...register('description', { required: 'Description is required' })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
            placeholder="Describe your project..."
          ></textarea>
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Project Image *
          </label>
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-full md:w-1/3 aspect-video rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
              {previewImage ? (
                <img 
                  src={previewImage} 
                  alt="Project preview" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image size={48} className="text-gray-400" />
              )}
            </div>
            <div className="flex-1 space-y-4 w-full">
              <div>
                <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
                  Image URL *
                </label>
                <input
                  id="image"
                  type="url"
                  {...register('image', { required: 'Image URL is required' })}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
                  placeholder="https://example.com/image.jpg"
                />
                {errors.image && (
                  <p className="mt-1 text-sm text-red-600">{errors.image.message}</p>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  You can use images from services like Unsplash or any other image hosting service.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setValue('image', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca4?auto=format&fit=crop&q=80&w=800')}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-sm transition-colors"
                  >
                    Tech Image 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('image', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800')}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-sm transition-colors"
                  >
                    Tech Image 2
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('image', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800')}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-sm transition-colors"
                  >
                    Tech Image 3
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="github" className="block text-sm font-medium text-gray-700 mb-1">
              GitHub URL
            </label>
            <input
              id="github"
              type="url"
              {...register('github')}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
              placeholder="https://github.com/username/repo"
            />
          </div>
          
          <div>
            <label htmlFor="demo" className="block text-sm font-medium text-gray-700 mb-1">
              Demo URL
            </label>
            <input
              id="demo"
              type="url"
              {...register('demo')}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
              placeholder="https://myproject.example.com"
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="tech" className="block text-sm font-medium text-gray-700 mb-1">
            Technologies
          </label>
          <div className="flex">
            <input
              id="tech"
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTech())}
              className="block flex-1 px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
              placeholder="Add a technology..."
            />
            <button
              type="button"
              onClick={addTech}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-r-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
            >
              <Plus size={18} />
            </button>
          </div>
          
          <div className="mt-2 flex flex-wrap gap-2">
            {techList.map((tech, index) => (
              <div
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
              >
                {tech}
                <button
                  type="button"
                  onClick={() => removeTech(tech)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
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
                {isEditing ? 'Update Project' : 'Create Project'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}