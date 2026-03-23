import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { X, Plus, Save } from 'lucide-react';
import { fetchEducation, addEducation, updateEducation } from '../../lib/supabase';

type EducationFormData = {
  degree: string;
  school: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  period?: string;
  courses?: string[];
};

type EducationFormProps = {
  isEditing?: boolean;
  onSuccess: () => void;
};

export default function EducationForm({ isEditing = false, onSuccess }: EducationFormProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courseInput, setCourseInput] = useState('');
  const [coursesList, setCoursesList] = useState<string[]>([]);
  const [dateType, setDateType] = useState<'range' | 'period'>('range');
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<EducationFormData>();

  useEffect(() => {
    if (isEditing && id) {
      const loadEducation = async () => {
        try {
          setLoading(true);
          console.log("Loading education with ID:", id);
          const { data, error } = await fetchEducation();
          
          if (error) {
            console.error("Error loading education for editing:", error);
            throw new Error(error.message);
          }
          
          const education = data?.find(e => e.id === id);
          if (!education) {
            console.warn("Education not found with ID:", id);
            navigate('/admin/education');
            return;
          }
          
          console.log("Education loaded successfully:", education);
          
          reset({
            degree: education.degree,
            school: education.school,
            location: education.location,
            start_date: education.start_date,
            end_date: education.end_date,
            period: education.period,
          });
          
          setCoursesList(education.courses || []);
          setDateType(education.period ? 'period' : 'range');
        } catch (err) {
          console.error('Error loading education:', err);
          setError('Failed to load education');
        } finally {
          setLoading(false);
        }
      };
      
      loadEducation();
    }
  }, [isEditing, id, reset, navigate]);

  const addCourse = () => {
    if (courseInput.trim() && !coursesList.includes(courseInput.trim())) {
      setCoursesList([...coursesList, courseInput.trim()]);
      setCourseInput('');
    }
  };

  const removeCourse = (course: string) => {
    setCoursesList(coursesList.filter(c => c !== course));
  };

  const onSubmit = async (data: EducationFormData) => {
    try {
      setSaving(true);
      setError(null);
      
      const educationData = {
        ...data,
        courses: coursesList,
      };
      
      // Clean up data based on date type
      if (dateType === 'period') {
        educationData.start_date = undefined;
        educationData.end_date = undefined;
      } else {
        educationData.period = undefined;
      }
      
      console.log("Submitting education data:", educationData);
      
      if (isEditing && id) {
        console.log("Updating education with ID:", id);
        const { error } = await updateEducation(id, educationData);
        if (error) {
          console.error("Error updating education:", error);
          throw new Error(error.message);
        }
      } else {
        console.log("Adding new education");
        const { error } = await addEducation(educationData);
        if (error) {
          console.error("Error adding education:", error);
          throw new Error(error.message);
        }
      }
      
      console.log("Education saved successfully");
      onSuccess();
    } catch (err) {
      console.error('Error saving education:', err);
      setError('Failed to save education: ' + (err instanceof Error ? err.message : String(err)));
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
    <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label htmlFor="degree" className="block text-sm font-medium text-gray-700 mb-1">
            Degree/Certificate *
          </label>
          <input
            id="degree"
            type="text"
            {...register('degree', { required: 'Degree is required' })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
            placeholder="Master en Data Science"
          />
          {errors.degree && (
            <p className="mt-1 text-sm text-red-600">{errors.degree.message}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="school" className="block text-sm font-medium text-gray-700 mb-1">
            Institution/School *
          </label>
          <input
            id="school"
            type="text"
            {...register('school', { required: 'Institution is required' })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
            placeholder="Université Paris-Saclay"
          />
          {errors.school && (
            <p className="mt-1 text-sm text-red-600">{errors.school.message}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <input
            id="location"
            type="text"
            {...register('location')}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
            placeholder="Paris, France"
          />
        </div>
        
        <div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Format
            </label>
            <div className="flex space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio text-accent"
                  checked={dateType === 'range'}
                  onChange={() => setDateType('range')}
                />
                <span className="ml-2">Date Range</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio text-accent"
                  checked={dateType === 'period'}
                  onChange={() => setDateType('period')}
                />
                <span className="ml-2">Text Period</span>
              </label>
            </div>
          </div>
          
          {dateType === 'range' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <input
                  id="start_date"
                  type="text"
                  {...register('start_date')}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
                  placeholder="2020"
                />
              </div>
              
              <div>
                <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-1">
                  End Date (or "Present")
                </label>
                <input
                  id="end_date"
                  type="text"
                  {...register('end_date')}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
                  placeholder="2023 or Present"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-1">
                Period
              </label>
              <input
                id="period"
                type="text"
                {...register('period')}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
                placeholder="2020 - Present"
              />
            </div>
          )}
        </div>
        
        <div>
          <label htmlFor="courses" className="block text-sm font-medium text-gray-700 mb-1">
            Key Courses
          </label>
          <div className="flex">
            <input
              id="courses"
              type="text"
              value={courseInput}
              onChange={(e) => setCourseInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCourse())}
              className="block flex-1 px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent"
              placeholder="Add a course..."
            />
            <button
              type="button"
              onClick={addCourse}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-r-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
            >
              <Plus size={18} />
            </button>
          </div>
          
          <div className="mt-2 flex flex-wrap gap-2">
            {coursesList.map((course, index) => (
              <div
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800"
              >
                {course}
                <button
                  type="button"
                  onClick={() => removeCourse(course)}
                  className="ml-1 text-purple-600 hover:text-purple-800"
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
                {isEditing ? 'Update Education' : 'Add Education'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}