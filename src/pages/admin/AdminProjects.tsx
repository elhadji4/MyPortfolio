import { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Trash2, Edit, Eye, ArrowLeft, Plus } from 'lucide-react';
import { useProjects, useDeleteProject } from '../../hooks/useQueries';
import ProjectForm from '../../components/admin/ProjectForm';

export default function AdminProjects() {
  const navigate = useNavigate();
  const { data: projects = [], isLoading: loading, error: queryError } = useProjects();
  const deleteProjectMutation = useDeleteProject();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) {
      return;
    }

    try {
      await deleteProjectMutation.mutateAsync(id);
      setError(null);
    } catch (err) {
      console.error('Error deleting project:', err);
      setError('Failed to delete project');
    }
  };

  const ProjectsList = () => {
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
          <p>{error || (queryError as Error)?.message || 'Failed to load projects'}</p>
        </div>
      );
    }

    if (projects.length === 0) {
      return (
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <h3 className="text-xl font-medium text-gray-700 mb-4">No projects found</h3>
          <p className="text-gray-500 mb-6">Get started by creating your first project</p>
          <Link
            to="/admin/projects/new"
            className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add Project
          </Link>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Technologies
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {projects.map((project) => (
                <tr key={project.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {project.image && (
                        <div className="flex-shrink-0 h-10 w-10 mr-3">
                          <img
                            className="h-10 w-10 rounded-md object-cover"
                            src={project.image}
                            alt={project.title}
                          />
                        </div>
                      )}
                      <div>
                        <div className="text-sm font-medium text-gray-900">{project.title}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {project.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-wrap gap-1">
                      {project.tech && project.tech.map((tech: string, index: number) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Link
                        to={`/projects#${project.id}`}
                        className="text-gray-500 hover:text-gray-700"
                        title="View"
                      >
                        <Eye size={18} />
                      </Link>
                      <Link
                        to={`/admin/projects/edit/${project.id}`}
                        className="text-blue-500 hover:text-blue-700"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(project.id)}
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
    );
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold">Projects</h1>
              <Link
                to="/admin/projects/new"
                className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
              >
                <Plus size={20} className="mr-2" />
                Add Project
              </Link>
            </div>
            <ProjectsList />
          </div>
        }
      />
      <Route
        path="/new"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/projects')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-3xl font-bold">Add New Project</h1>
            </div>
            <ProjectForm onSuccess={() => navigate('/admin/projects')} />
          </div>
        }
      />
      <Route
        path="/edit/:id"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/projects')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-3xl font-bold">Edit Project</h1>
            </div>
            <ProjectForm isEditing onSuccess={() => navigate('/admin/projects')} />
          </div>
        }
      />
    </Routes>
  );
}