import { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Trash2, Edit, ArrowLeft, Plus, Calendar, MapPin } from 'lucide-react';
import { useEducation, useDeleteEducation } from '../../hooks/useQueries';
import EducationForm from '../../components/admin/EducationForm';

export default function AdminEducation() {
  const navigate = useNavigate();
  const { data: education = [], isLoading: loading, error: queryError } = useEducation();
  const deleteEducationMutation = useDeleteEducation();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this education entry?')) {
      return;
    }

    try {
      await deleteEducationMutation.mutateAsync(id);
      setError(null);
    } catch (err) {
      console.error('Error deleting education:', err);
      setError('Failed to delete education');
    }
  };

  const EducationList = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
        </div>
      );
    }

    if (error || queryError) {
      return (
        <div className="bg-red-50 text-red-600 p-6 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Error</h2>
          <p>{error || (queryError as Error)?.message || 'Failed to load education'}</p>
        </div>
      );
    }

    if (education.length === 0) {
      return (
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <h3 className="text-xl font-medium text-gray-700 mb-4">No education entries found</h3>
          <p className="text-gray-500 mb-6">Get started by adding your education history</p>
          <Link
            to="/admin/education/new"
            className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add Education
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {education.map((edu) => (
          <div key={edu.id} className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{edu.degree}</h3>
                <p className="text-lg text-gray-700">{edu.school}</p>
                
                <div className="mt-2 space-y-1">
                  <div className="flex items-center text-gray-600">
                    <Calendar size={16} className="mr-2" />
                    <span>{edu.period || `${edu.start_date} - ${edu.end_date || 'Present'}`}</span>
                  </div>
                  
                  {edu.location && (
                    <div className="flex items-center text-gray-600">
                      <MapPin size={16} className="mr-2" />
                      <span>{edu.location}</span>
                    </div>
                  )}
                </div>
                
                {edu.courses && edu.courses.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-700 mb-2">Key Courses:</h4>
                    <div className="flex flex-wrap gap-2">
                      {edu.courses.map((course: string, i: number) => (
                        <span 
                          key={i}
                          className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                        >
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex space-x-2">
                <Link
                  to={`/admin/education/edit/${edu.id}`}
                  className="text-blue-500 hover:text-blue-700"
                  title="Edit"
                >
                  <Edit size={18} />
                </Link>
                <button
                  onClick={() => handleDelete(edu.id)}
                  className="text-red-500 hover:text-red-700"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold">Education</h1>
              <Link
                to="/admin/education/new"
                className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
              >
                <Plus size={20} className="mr-2" />
                Add Education
              </Link>
            </div>
            <EducationList />
          </div>
        }
      />
      <Route
        path="/new"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/education')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-3xl font-bold">Add New Education</h1>
            </div>
            <EducationForm onSuccess={() => navigate('/admin/education')} />
          </div>
        }
      />
      <Route
        path="/edit/:id"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/education')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-3xl font-bold">Edit Education</h1>
            </div>
            <EducationForm isEditing onSuccess={() => navigate('/admin/education')} />
          </div>
        }
      />
    </Routes>
  );
}