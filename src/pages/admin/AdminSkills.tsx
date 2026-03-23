import { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Trash2, Edit, ArrowLeft, Plus } from 'lucide-react';
import { useSkills, useDeleteSkill } from '../../hooks/useQueries';
import SkillForm from '../../components/admin/SkillForm';

export default function AdminSkills() {
  const navigate = useNavigate();
  const { data: skills = [], isLoading: loading, error: queryError } = useSkills();
  const deleteSkillMutation = useDeleteSkill();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this skill?')) {
      return;
    }

    try {
      await deleteSkillMutation.mutateAsync(id);
      setError(null);
    } catch (err) {
      console.error('Error deleting skill:', err);
      setError('Failed to delete skill');
    }
  };

  const SkillsList = () => {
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
          <p>{error || (queryError as Error)?.message || 'Failed to load skills'}</p>
        </div>
      );
    }

    if (skills.length === 0) {
      return (
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <h3 className="text-xl font-medium text-gray-700 mb-4">No skills found</h3>
          <p className="text-gray-500 mb-6">Get started by adding your first skill</p>
          <Link
            to="/admin/skills/new"
            className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add Skill
          </Link>
        </div>
      );
    }

    // Group skills by category
    const groupedSkills: Record<string, any[]> = {};
    skills.forEach(skill => {
      if (!groupedSkills[skill.category]) {
        groupedSkills[skill.category] = [];
      }
      groupedSkills[skill.category].push(skill);
    });

    return (
      <div className="space-y-6">
        {Object.entries(groupedSkills).map(([category, categorySkills]) => (
          <div key={category} className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b">
              <h3 className="text-lg font-medium text-gray-700">{category}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Skill
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Level
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {categorySkills.map((skill) => (
                    <tr key={skill.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{skill.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {skill.level && (
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 max-w-[150px]">
                              <div 
                                className="bg-blue-600 h-2.5 rounded-full" 
                                style={{ width: `${skill.level}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-500">{skill.level}%</span>
                          </div>
                        )}
                        {skill.level_text && (
                          <span className="text-sm text-gray-500">{skill.level_text}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <Link
                            to={`/admin/skills/edit/${skill.id}`}
                            className="text-blue-500 hover:text-blue-700"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </Link>
                          <button
                            onClick={() => handleDelete(skill.id)}
                            className="text-red-500 hover:text-red-700"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
              <h1 className="text-3xl font-bold">Skills</h1>
              <Link
                to="/admin/skills/new"
                className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
              >
                <Plus size={20} className="mr-2" />
                Add Skill
              </Link>
            </div>
            <SkillsList />
          </div>
        }
      />
      <Route
        path="/new"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/skills')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-3xl font-bold">Add New Skill</h1>
            </div>
            <SkillForm onSuccess={() => navigate('/admin/skills')} />
          </div>
        }
      />
      <Route
        path="/edit/:id"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/skills')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-3xl font-bold">Edit Skill</h1>
            </div>
            <SkillForm isEditing onSuccess={() => navigate('/admin/skills')} />
          </div>
        }
      />
    </Routes>
  );
}