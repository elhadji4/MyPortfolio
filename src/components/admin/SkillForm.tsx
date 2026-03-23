import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Save } from 'lucide-react';
import { fetchSkills, addSkill, updateSkill } from '../../lib/supabase';

type SkillFormData = {
  name: string;
  category: string;
  level?: number;
  level_text?: string;
};

type SkillFormProps = {
  isEditing?: boolean;
  onSuccess: () => void;
};

export default function SkillForm({ isEditing = false, onSuccess }: SkillFormProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [skillType, setSkillType] = useState<'percentage' | 'text'>('percentage');
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<SkillFormData>();
  
  const category = watch('category');

  useEffect(() => {
    if (isEditing && id) {
      const loadSkill = async () => {
        try {
          setLoading(true);
          const { data, error } = await fetchSkills();
          
          if (error) throw new Error(error.message);
          
          const skill = data?.find(s => s.id === id);
          if (!skill) {
            navigate('/admin/skills');
            return;
          }
          
          reset({
            name: skill.name,
            category: skill.category,
            level: skill.level,
            level_text: skill.level_text,
          });
          
          setSkillType(skill.level !== undefined ? 'percentage' : 'text');
        } catch (err) {
          console.error('Error loading skill:', err);
          setError('Failed to load skill');
        } finally {
          setLoading(false);
        }
      };
      
      loadSkill();
    }
  }, [isEditing, id, reset, navigate]);

  const onSubmit = async (data: SkillFormData) => {
    try {
      setSaving(true);
      setError(null);
      
      // Clean up data based on skill type
      if (skillType === 'percentage') {
        data.level_text = undefined;
      } else {
        data.level = undefined;
      }
      
      if (isEditing && id) {
        const { error } = await updateSkill(id, data);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await addSkill(data);
        if (error) throw new Error(error.message);
      }
      
      onSuccess();
    } catch (err) {
      console.error('Error saving skill:', err);
      setError('Failed to save skill');
      setSaving(false);
    }
  };

  const handleSkillTypeChange = (type: 'percentage' | 'text') => {
    setSkillType(type);
    if (type === 'percentage') {
      setValue('level_text', undefined);
    } else {
      setValue('level', undefined);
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
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Skill Name *
          </label>
          <input
            id="name"
            type="text"
            {...register('name', { required: 'Skill name is required' })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
            placeholder="Python"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            id="category"
            {...register('category', { required: 'Category is required' })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
          >
            <option value="">Select a category</option>
            <option value="Technical Skills">Technical Skills</option>
            <option value="Languages">Languages</option>
            <option value="Tools & Technologies">Tools & Technologies</option>
            <option value="Soft Skills">Soft Skills</option>
            <option value="Other">Other</option>
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
          )}
        </div>
        
        {category && (
          <div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skill Level Type
              </label>
              <div className="flex space-x-4">
                <label className="inline-flex items-center">
                  <input
                    type="radio"
                    className="form-radio text-accent"
                    checked={skillType === 'percentage'}
                    onChange={() => handleSkillTypeChange('percentage')}
                  />
                  <span className="ml-2">Percentage</span>
                </label>
                <label className="inline-flex items-center">
                  <input
                    type="radio"
                    className="form-radio text-accent"
                    checked={skillType === 'text'}
                    onChange={() => handleSkillTypeChange('text')}
                  />
                  <span className="ml-2">Text Description</span>
                </label>
              </div>
            </div>
            
            {skillType === 'percentage' ? (
              <div>
                <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-1">
                  Skill Level (0-100%)
                </label>
                <input
                  id="level"
                  type="number"
                  min="0"
                  max="100"
                  {...register('level', { 
                    min: { value: 0, message: 'Minimum value is 0' },
                    max: { value: 100, message: 'Maximum value is 100' }
                  })}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
                  placeholder="85"
                />
                {errors.level && (
                  <p className="mt-1 text-sm text-red-600">{errors.level.message}</p>
                )}
              </div>
            ) : (
              <div>
                <label htmlFor="level_text" className="block text-sm font-medium text-gray-700 mb-1">
                  Skill Level Description
                </label>
                <input
                  id="level_text"
                  type="text"
                  {...register('level_text')}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
                  placeholder="Fluent"
                />
              </div>
            )}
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
                Saving...
              </>
            ) : (
              <>
                <Save size={18} className="mr-2" />
                {isEditing ? 'Update Skill' : 'Add Skill'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}