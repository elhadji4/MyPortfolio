import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Create Supabase client with explicit session handling
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true, // Enable session persistence
    storageKey: 'portfolio-auth', // Custom storage key
    storage: window.localStorage, // Use localStorage for session storage
    autoRefreshToken: true, // Enable automatic token refresh
  }
});

// Authentication helpers
export const signIn = async (email: string, password: string) => {
  try {
    // First attempt to sign in
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { data: null, error };
    }

    // Check if 2FA is enabled
    const user = data.user;
    const twoFactorEnabled = user?.user_metadata?.two_factor_enabled === true;

    if (twoFactorEnabled) {
      // Send OTP code via edge function
      const { error: otpError } = await sendOTP(user.user_metadata.phone_number);
      
      if (otpError) {
        throw new Error('Failed to send OTP code');
      }

      return { data: null, needsVerification: true };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Error during sign in:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error during sign in') };
  }
};

export const signOut = async () => {
  try {
    // Clear any stored session data
    window.localStorage.removeItem('portfolio-auth');
    
    const { error } = await supabase.auth.signOut();
    return { error };
  } catch (err) {
    console.error('Error during sign out:', err);
    return { error: err instanceof Error ? err : new Error('Unknown error during sign out') };
  }
};

export const getCurrentUser = async () => {
  try {
    // First try to get the session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error('Error getting session:', sessionError);
      return { user: null, error: null }; // Return null error since this is an expected state
    }
    
    // If no session exists, return null user without attempting refresh
    if (!session) {
      return { user: null, error: null };
    }
    
    // If session exists but might be expired, try to refresh it
    try {
      const { data: { user }, error: refreshError } = await supabase.auth.refreshSession();
      
      if (refreshError) {
        console.error('Error refreshing session:', refreshError);
        // Clear stored session data on refresh error
        window.localStorage.removeItem('portfolio-auth');
        return { user: null, error: null }; // Return null error since this is an expected state
      }
      
      return { user, error: null };
    } catch (refreshErr) {
      console.error('Exception refreshing session:', refreshErr);
      // Clear stored session data on refresh exception
      window.localStorage.removeItem('portfolio-auth');
      return { user: null, error: null }; // Return null error since this is an expected state
    }
  } catch (err) {
    console.error('Exception getting current user:', err);
    return { user: null, error: null }; // Return null error since this is an expected state
  }
};

export const verifyPhoneOTP = async (code: string) => {
  try {
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      throw new Error('User not found');
    }

    // Check if the code matches and hasn't expired
    const storedCode = user.user_metadata?.current_otp;
    const codeCreatedAt = user.user_metadata?.otp_created_at;
    
    if (!storedCode || !codeCreatedAt) {
      throw new Error('No OTP code found');
    }

    // Check if code has expired (5 minutes)
    const expiryTime = new Date(codeCreatedAt).getTime() + 5 * 60 * 1000;
    if (Date.now() > expiryTime) {
      throw new Error('OTP code has expired');
    }

    // Verify the code
    if (code !== storedCode) {
      throw new Error('Invalid OTP code');
    }

    // Clear the OTP code from metadata
    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        current_otp: null,
        otp_created_at: null
      }
    });

    if (updateError) {
      throw updateError;
    }

    return { error: null };
  } catch (err) {
    console.error('Error verifying phone OTP:', err);
    return { error: err instanceof Error ? err : new Error('Unknown error during verification') };
  }
};

// Helper function to send OTP via edge function
const sendOTP = async (phoneNumber: string) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      throw new Error('No active session');
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/send-otp`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ phoneNumber })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send OTP');
    }

    return { error: null };
  } catch (err) {
    console.error('Error sending OTP:', err);
    return { error: err instanceof Error ? err : new Error('Failed to send OTP') };
  }
};

// Database helpers
export const fetchProjects = async () => {
  try {
    console.log('Fetching projects data...');
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Supabase error fetching projects:', error);
      throw error;
    }
    
    console.log('Projects data fetched successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error fetching projects:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error fetching projects') };
  }
};

export const addProject = async (project: any) => {
  try {
    console.log('Adding project with data:', project);
    
    // Ensure tech is an array
    if (project.tech && !Array.isArray(project.tech)) {
      project.tech = [];
    }
    
    const { data, error } = await supabase
      .from('projects')
      .insert([project])
      .select();
    
    if (error) {
      console.error('Supabase error adding project:', error);
      throw error;
    }
    
    console.log('Project added successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error adding project:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error adding project') };
  }
};

export const updateProject = async (id: string, updates: any) => {
  try {
    console.log('Updating project with ID:', id);
    console.log('Update data:', updates);
    
    // Ensure tech is an array
    if (updates.tech && !Array.isArray(updates.tech)) {
      updates.tech = [];
    }
    
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Supabase error updating project:', error);
      throw error;
    }
    
    console.log('Project updated successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error updating project:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error updating project') };
  }
};

export const deleteProject = async (id: string) => {
  try {
    console.log('Deleting project with ID:', id);
    
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error deleting project:', error);
      throw error;
    }
    
    console.log('Project deleted successfully');
    return { error: null };
  } catch (err) {
    console.error('Error deleting project:', err);
    return { error: err instanceof Error ? err : new Error('Unknown error deleting project') };
  }
};

export const fetchSkills = async () => {
  try {
    console.log('Fetching skills data...');
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('category', { ascending: true });
    
    if (error) {
      console.error('Supabase error fetching skills:', error);
      throw error;
    }
    
    console.log('Skills data fetched successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error fetching skills:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error fetching skills') };
  }
};

export const addSkill = async (skill: any) => {
  try {
    console.log('Adding skill with data:', skill);
    
    const { data, error } = await supabase
      .from('skills')
      .insert([skill])
      .select();
    
    if (error) {
      console.error('Supabase error adding skill:', error);
      throw error;
    }
    
    console.log('Skill added successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error adding skill:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error adding skill') };
  }
};

export const updateSkill = async (id: string, updates: any) => {
  try {
    console.log('Updating skill with ID:', id);
    console.log('Update data:', updates);
    
    const { data, error } = await supabase
      .from('skills')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Supabase error updating skill:', error);
      throw error;
    }
    
    console.log('Skill updated successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error updating skill:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error updating skill') };
  }
};

export const deleteSkill = async (id: string) => {
  try {
    console.log('Deleting skill with ID:', id);
    
    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error deleting skill:', error);
      throw error;
    }
    
    console.log('Skill deleted successfully');
    return { error: null };
  } catch (err) {
    console.error('Error deleting skill:', err);
    return { error: err instanceof Error ? err : new Error('Unknown error deleting skill') };
  }
};

export const fetchEducation = async () => {
  try {
    console.log('Fetching education data...');
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('start_date', { ascending: false });
    
    if (error) {
      console.error('Supabase error fetching education:', error);
      throw error;
    }
    
    console.log('Education data fetched successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error fetching education:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error fetching education') };
  }
};

export const addEducation = async (education: any) => {
  try {
    console.log('Adding education with data:', education);
    
    // Ensure courses is an array
    if (education.courses && !Array.isArray(education.courses)) {
      education.courses = [];
    }
    
    const { data, error } = await supabase
      .from('education')
      .insert([education])
      .select();
    
    if (error) {
      console.error('Supabase error adding education:', error);
      throw error;
    }
    
    console.log('Education added successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error adding education:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error adding education') };
  }
};

export const updateEducation = async (id: string, updates: any) => {
  try {
    console.log('Updating education with ID:', id);
    console.log('Update data:', updates);
    
    // Ensure courses is an array
    if (updates.courses && !Array.isArray(updates.courses)) {
      updates.courses = [];
    }
    
    const { data, error } = await supabase
      .from('education')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Supabase error updating education:', error);
      throw error;
    }
    
    console.log('Education updated successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error updating education:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error updating education') };
  }
};

export const deleteEducation = async (id: string) => {
  try {
    console.log('Deleting education with ID:', id);
    
    const { error } = await supabase
      .from('education')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error deleting education:', error);
      throw error;
    }
    
    console.log('Education deleted successfully');
    return { error: null };
  } catch (err) {
    console.error('Error deleting education:', err);
    return { error: err instanceof Error ? err : new Error('Unknown error deleting education') };
  }
};

export const fetchProfile = async () => {
  try {
    console.log('Fetching profile data...');
    const { data, error } = await supabase
      .from('profile')
      .select('*')
      .limit(1)
      .single();
    
    if (error) {
      console.error("Error fetching profile:", error);
      // Fallback to default profile data if there's an error
      return { 
        data: {
          id: "default-profile-id",
          name: 'Nahim Hadji',
          tagline: 'Contemplative coder and analyst. Inspired by tough problems.',
          bio: 'Hello! I\'m Nahim, a passionate Data Scientist based in Paris, France. With a strong foundation in mathematics and computer science, I specialize in turning complex data into actionable insights.',
          location: 'Paris, France',
          email: 'elhadji4@live.com',
          github: 'https://github.com/elhadji4',
          linkedin: 'https://www.linkedin.com/in/nahim-hadji-bin-masudi-597479187/',
          avatar: 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=800',
          cv_url: '',
          quick_facts: {
            experience: '5+ Years Coding Experience',
            education: 'Master\'s in Data Science',
            coffee: 'Coffee Enthusiast',
            languages: 'Speaks 3 Languages'
          }
        }, 
        error: null 
      };
    }
    
    console.log('Profile data fetched successfully:', data);
    return { data, error };
  } catch (err) {
    console.error("Exception in fetchProfile:", err);
    // Return default profile data in case of exception
    return { 
      data: {
        id: "default-profile-id",
        name: 'Nahim Hadji',
        tagline: 'Contemplative coder and analyst. Inspired by tough problems.',
        bio: 'Hello! I\'m Nahim, a passionate Data Scientist based in Paris, France. With a strong foundation in mathematics and computer science, I specialize in turning complex data into actionable insights.',
        location: 'Paris, France',
        email: 'elhadji4@live.com',
        github: 'https://github.com/elhadji4',
        linkedin: 'https://www.linkedin.com/in/nahim-hadji-bin-masudi-597479187/',
        avatar: 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=800',
        cv_url: '',
        quick_facts: {
          experience: '5+ Years Coding Experience',
          education: 'Master\'s in Data Science',
          coffee: 'Coffee Enthusiast',
          languages: 'Speaks 3 Languages'
        }
      }, 
      error: null 
    };
  }
};

export const updateProfile = async (updates: any) => {
  try {
    console.log('Updating profile with data:', updates);
    
    // Create a clean profile data object without any references to auth.users
    const profileData = {
      name: updates.name,
      tagline: updates.tagline,
      bio: updates.bio,
      email: updates.email,
      location: updates.location,
      github: updates.github,
      linkedin: updates.linkedin,
      avatar: updates.avatar,
      cv_url: updates.cv_url,
      quick_facts: updates.quick_facts,
      updated_at: new Date().toISOString()
    };

    // First check if we have any profile records
    const { data: existingProfiles, error: fetchError } = await supabase
      .from('profile')
      .select('id')
      .limit(1);
    
    if (fetchError) {
      throw new Error(`Error fetching profile: ${fetchError.message}`);
    }
    
    if (existingProfiles && existingProfiles.length > 0) {
      // Update existing profile
      const existingProfile = existingProfiles[0];
      
      const { data, error } = await supabase
        .from('profile')
        .update(profileData)
        .eq('id', existingProfile.id)
        .select();
      
      if (error) throw new Error(`Error updating profile: ${error.message}`);
      console.log('Profile updated successfully:', data);
      return { data, error: null };
    } else {
      // Insert new profile
      const { data, error } = await supabase
        .from('profile')
        .insert([profileData])
        .select();
      
      if (error) throw new Error(`Error creating profile: ${error.message}`);
      console.log('Profile created successfully:', data);
      return { data, error: null };
    }
  } catch (err: any) {
    console.error("Error in updateProfile:", err);
    return { data: null, error: err };
  }
};

export const fetchCertificates = async () => {
  try {
    console.log('Fetching certificates data...');
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('date', { ascending: false });
    
    if (error) {
      console.error('Supabase error fetching certificates:', error);
      throw error;
    }
    
    console.log('Certificates data fetched successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error fetching certificates:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error fetching certificates') };
  }
};

export const addCertificate = async (certificate: any) => {
  try {
    console.log('Adding certificate with data:', certificate);
    
    const { data, error } = await supabase
      .from('certificates')
      .insert([certificate])
      .select();
    
    if (error) {
      console.error('Supabase error adding certificate:', error);
      throw error;
    }
    
    console.log('Certificate added successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error adding certificate:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error adding certificate') };
  }
};

export const updateCertificate = async (id: string, updates: any) => {
  try {
    console.log('Updating certificate with ID:', id);
    console.log('Update data:', updates);
    
    const { data, error } = await supabase
      .from('certificates')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Supabase error updating certificate:', error);
      throw error;
    }
    
    console.log('Certificate updated successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error updating certificate:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error updating certificate') };
  }
};

export const deleteCertificate = async (id: string) => {
  try {
    console.log('Deleting certificate with ID:', id);
    
    const { error } = await supabase
      .from('certificates')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error deleting certificate:', error);
      throw error;
    }
    
    console.log('Certificate deleted successfully');
    return { error: null };
  } catch (err) {
    console.error('Error deleting certificate:', err);
    return { error: err instanceof Error ? err : new Error('Unknown error deleting certificate') };
  }
};

export const fetchTestimonials = async () => {
  try {
    console.log('Fetching all testimonials data...');
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Supabase error fetching testimonials:', error);
      throw error;
    }
    
    console.log('Testimonials data fetched successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error fetching testimonials:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error fetching testimonials') };
  }
};

export const fetchPublicTestimonials = async () => {
  try {
    console.log('Fetching public testimonials data...');
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('approved', true)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Supabase error fetching public testimonials:', error);
      throw error;
    }
    
    console.log('Public testimonials data fetched successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error fetching public testimonials:', err);
    return { data: [], error: err instanceof Error ? err : new Error('Unknown error fetching public testimonials') };
  }
};

export const addTestimonial = async (testimonial: any) => {
  try {
    console.log('Adding testimonial with data:', testimonial);
    
    const { data, error } = await supabase
      .from('testimonials')
      .insert([testimonial])
      .select();
    
    if (error) {
      console.error('Supabase error adding testimonial:', error);
      throw error;
    }
    
    console.log('Testimonial added successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error adding testimonial:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error adding testimonial') };
  }
};

export const updateTestimonial = async (id: string, updates: any) => {
  try {
    console.log('Updating testimonial with ID:', id);
    console.log('Update data:', updates);
    
    const { data, error } = await supabase
      .from('testimonials')
      .update(updates)
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Supabase error updating testimonial:', error);
      throw error;
    }
    
    console.log('Testimonial updated successfully:', data);
    return { data, error: null };
  } catch (err) {
    console.error('Error updating testimonial:', err);
    return { data: null, error: err instanceof Error ? err : new Error('Unknown error updating testimonial') };
  }
};

export const deleteTestimonial = async (id: string) => {
  try {
    console.log('Deleting testimonial with ID:', id);
    
    const { error } = await supabase
      .from('testimonials')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error deleting testimonial:', error);
      throw error;
    }
    
    console.log('Testimonial deleted successfully');
    return { error: null };
  } catch (err) {
    console.error('Error deleting testimonial:', err);
    return { error: err instanceof Error ? err : new Error('Unknown error deleting testimonial') };
  }
};