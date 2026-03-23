import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Save, Plus, Trash2, Coffee, Dumbbell, SwissFranc as Swim, FlagTriangleRight, Bike, Music, Gamepad2, BookOpen, Camera, Plane, Palette, ChefHat, Shirt, MapPin, Calendar, GraduationCap, Globe2 } from 'lucide-react';
import { fetchProfile, updateProfile } from '../../lib/supabase';
import LoadingSpinner from '../../components/LoadingSpinner';

// Available icons for quick facts
const AVAILABLE_ICONS = [
  { id: 'coffee', label: 'Coffee', icon: <Coffee size={20} /> },
  { id: 'gym', label: 'Gym', icon: <Dumbbell size={20} /> },
  { id: 'swimming', label: 'Swimming', icon: <Swim size={20} /> },
  { id: 'football', label: 'Football', icon: <FlagTriangleRight size={20} /> },
  { id: 'cycling', label: 'Cycling', icon: <Bike size={20} /> },
  { id: 'music', label: 'Music', icon: <Music size={20} /> },
  { id: 'gaming', label: 'Gaming', icon: <Gamepad2 size={20} /> },
  { id: 'reading', label: 'Reading', icon: <BookOpen size={20} /> },
  { id: 'photography', label: 'Photography', icon: <Camera size={20} /> },
  { id: 'travel', label: 'Travel', icon: <Plane size={20} /> },
  { id: 'art', label: 'Art', icon: <Palette size={20} /> },
  { id: 'cooking', label: 'Cooking', icon: <ChefHat size={20} /> },
  { id: 'fashion', label: 'Fashion', icon: <Shirt size={20} /> },
];

type QuickFact = {
  id: string;
  label: string;
  value: string;
};

type QuickFactsFormData = {
  facts: QuickFact[];
};

export default function QuickFactsEditor() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const { register, control, handleSubmit, reset, setValue, watch } = useForm<QuickFactsFormData>({
    defaultValues: {
      facts: [
        { id: 'location', label: 'Location', value: 'Paris, France' },
        { id: 'experience', label: 'Experience', value: '5+ Years Coding Experience' },
        { id: 'education', label: 'Education', value: 'Master\'s in Data Science' },
        { id: 'coffee', label: 'Interest', value: 'Coffee Enthusiast' },
        { id: 'languages', label: 'Languages', value: 'Speaks 3 Languages' },
      ]
    }
  });
  
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: "facts"
  });

  // Watch all fact IDs to update the UI when they change
  const watchedFacts = watch("facts");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        console.log("QuickFactsEditor: Loading profile data...");
        const { data, error } = await fetchProfile();
        
        if (error) {
          console.error("QuickFactsEditor: Error loading profile:", error);
          throw new Error(error.message);
        }
        
        console.log("QuickFactsEditor: Profile data loaded:", data);
        
        if (data && data.quick_facts) {
          // Convert quick_facts object to array format for the form
          const factsArray = Object.entries(data.quick_facts).map(([id, value]) => ({
            id,
            label: id.charAt(0).toUpperCase() + id.slice(1), // Capitalize first letter
            value: value as string
          }));
          
          reset({ facts: factsArray });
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

  const onSubmit = async (data: QuickFactsFormData) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      console.log("QuickFactsEditor: Submitting form data:", data);
      
      // Convert facts array to object format for storage
      const quickFactsObject: Record<string, string> = {};
      data.facts.forEach(fact => {
        quickFactsObject[fact.id] = fact.value;
      });
      
      // Get current profile data
      const { data: currentProfile } = await fetchProfile();
      
      // Update only the quick_facts field
      const profileData = {
        ...currentProfile,
        quick_facts: quickFactsObject
      };
      
      // Update profile with new quick facts
      const { error } = await updateProfile(profileData);
      
      if (error) {
        console.error("QuickFactsEditor: Error updating profile:", error);
        throw new Error(error.message);
      }
      
      console.log("QuickFactsEditor: Quick facts updated successfully");
      setSuccess('Quick facts updated successfully');
    } catch (err: any) {
      console.error('Error updating quick facts:', err);
      setError('Failed to update quick facts: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const addNewFact = () => {
    append({ id: `interest${fields.length}`, label: 'Interest', value: 'New Interest' });
  };

  const handleIconSelect = (index: number, iconId: string, iconLabel: string) => {
    // Update the form field with the selected icon
    update(index, {
      ...fields[index],
      id: iconId,
      label: iconLabel
    });
  };

  const handleInterestSelect = (index: number, interestType: string) => {
    // Update the value based on the selected interest type
    const interestValues = {
      'coffee': 'Coffee Enthusiast',
      'gym': 'Fitness Enthusiast',
      'swimming': 'Swimming Enthusiast',
      'football': 'Football Fan',
      'cycling': 'Cycling Enthusiast',
      'music': 'Music Lover',
      'gaming': 'Gaming Enthusiast',
      'reading': 'Avid Reader',
      'photography': 'Photography Enthusiast',
      'travel': 'Travel Enthusiast',
      'art': 'Art Lover',
      'cooking': 'Cooking Enthusiast',
      'fashion': 'Fashion Enthusiast'
    };
    
    setValue(`facts.${index}.value`, interestValues[interestType as keyof typeof interestValues] || 'Enthusiast');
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
        <h1 className="text-3xl font-bold text-primary dark:text-white">Quick Facts Editor</h1>
      </div>
      
      <p className="text-gray-600 dark:text-gray-300 mb-6">
        Customize the quick facts that appear on your home page. These are the small pieces of information shown below the hero section.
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
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-primary dark:text-white">Fact #{index + 1}</h3>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    disabled={fields.length <= 1}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Label
                    </label>
                    <input
                      type="text"
                      {...register(`facts.${index}.label`)}
                      className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                      placeholder="Fact Label"
                    />
                    <input
                      type="hidden"
                      {...register(`facts.${index}.id`)}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Value
                    </label>
                    <input
                      type="text"
                      {...register(`facts.${index}.value`)}
                      className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                      placeholder="Fact Value"
                    />
                  </div>
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Select Icon
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {/* Default icons */}
                    <div 
                      className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                        watchedFacts[index]?.id === 'location' 
                          ? 'bg-accent/20 text-accent border border-accent' 
                          : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                      onClick={() => handleIconSelect(index, 'location', 'Location')}
                    >
                      <MapPin size={20} />
                      <span className="text-sm">Location</span>
                    </div>
                    <div 
                      className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                        watchedFacts[index]?.id === 'experience' 
                          ? 'bg-accent/20 text-accent border border-accent' 
                          : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                      onClick={() => handleIconSelect(index, 'experience', 'Experience')}
                    >
                      <Calendar size={20} />
                      <span className="text-sm">Experience</span>
                    </div>
                    <div 
                      className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                        watchedFacts[index]?.id === 'education' 
                          ? 'bg-accent/20 text-accent border border-accent' 
                          : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                      onClick={() => handleIconSelect(index, 'education', 'Education')}
                    >
                      <GraduationCap size={20} />
                      <span className="text-sm">Education</span>
                    </div>
                    <div 
                      className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                        watchedFacts[index]?.id === 'languages' 
                          ? 'bg-accent/20 text-accent border border-accent' 
                          : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-transparent'
                      }`}
                      onClick={() => handleIconSelect(index, 'languages', 'Languages')}
                    >
                      <Globe2 size={20} />
                      <span className="text-sm">Languages</span>
                    </div>
                    
                    {/* Interest icons */}
                    {AVAILABLE_ICONS.map(icon => (
                      <div 
                        key={icon.id}
                        className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                          watchedFacts[index]?.id === icon.id 
                            ? 'bg-accent/20 text-accent border border-accent' 
                            : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-transparent'
                        }`}
                        onClick={() => {
                          handleIconSelect(index, icon.id, icon.label);
                          handleInterestSelect(index, icon.id);
                        }}
                      >
                        {icon.icon}
                        <span className="text-sm">{icon.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Interest value suggestions if this is an interest fact */}
                {AVAILABLE_ICONS.some(icon => icon.id === watchedFacts[index]?.id) && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Interest Description Suggestions
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setValue(`facts.${index}.value`, `${watchedFacts[index]?.id.charAt(0).toUpperCase() + watchedFacts[index]?.id.slice(1)} Enthusiast`)}
                        className="px-3 py-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-sm transition-colors"
                      >
                        {watchedFacts[index]?.id.charAt(0).toUpperCase() + watchedFacts[index]?.id.slice(1)} Enthusiast
                      </button>
                      <button
                        type="button"
                        onClick={() => setValue(`facts.${index}.value`, `Passionate about ${watchedFacts[index]?.id}`)}
                        className="px-3 py-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-sm transition-colors"
                      >
                        Passionate about {watchedFacts[index]?.id}
                      </button>
                      <button
                        type="button"
                        onClick={() => setValue(`facts.${index}.value`, `Loves ${watchedFacts[index]?.id}`)}
                        className="px-3 py-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-sm transition-colors"
                      >
                        Loves {watchedFacts[index]?.id}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            <button
              type="button"
              onClick={addNewFact}
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-primary-light hover:bg-gray-50 dark:hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
            >
              <Plus size={18} className="mr-2" />
              Add Another Fact
            </button>
          </div>
        </div>
        
        <div className="flex justify-end">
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
                Save Quick Facts
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}