import { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Trash2, Edit, ArrowLeft, Plus, Award, ExternalLink, BookOpen } from 'lucide-react';
import { useCertificates, useDeleteCertificate } from '../../hooks/useQueries';
import CertificateForm from '../../components/admin/CertificateForm';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminCertificates() {
  const navigate = useNavigate();
  const { data: certificates = [], isLoading: loading, error: queryError } = useCertificates();
  const deleteCertificateMutation = useDeleteCertificate();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this certificate?')) {
      return;
    }

    try {
      await deleteCertificateMutation.mutateAsync(id);
      setError(null);
    } catch (err) {
      console.error('Error deleting certificate:', err);
      setError('Failed to delete certificate');
    }
  };

  const CertificatesList = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="large" />
        </div>
      );
    }

    if (error || queryError) {
      return (
        <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-200 p-6 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Error</h2>
          <p>{error || (queryError as Error)?.message || 'Failed to load certificates'}</p>
        </div>
      );
    }

    if (!certificates || certificates.length === 0) {
      return (
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-8 text-center">
          <Award size={48} className="mx-auto text-gray-400 dark:text-gray-600 mb-4" />
          <h3 className="text-xl font-medium text-gray-700 dark:text-white mb-4">No certificates found</h3>
          <p className="text-gray-500 dark:text-gray-300 mb-6">Get started by adding your certifications and achievements</p>
          <Link
            to="/admin/certificates/new"
            className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add Certificate
          </Link>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {certificates.map((cert) => (
          <div key={cert.id} className="bg-white dark:bg-primary rounded-xl shadow-md overflow-hidden">
            <div className="flex p-6">
              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={cert.badge}
                  alt={cert.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="ml-4 flex-1">
                <div className="flex justify-between">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{cert.title}</h3>
                  <div className="flex space-x-2">
                    <Link
                      to={`/admin/certificates/edit/${cert.id}`}
                      className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      title="Edit"
                    >
                      <Edit size={18} />
                    </Link>
                    <button
                      onClick={() => handleDelete(cert.id)}
                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-300">{cert.issuer}</p>
                <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm mt-1">
                  <Award size={14} className="mr-1" />
                  <span>{cert.date}</span>
                </div>
                {cert.link && (
                  <a 
                    href={cert.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center mt-2 text-sm text-accent hover:text-accent/80"
                  >
                    <ExternalLink size={14} className="mr-1" />
                    View Certificate
                  </a>
                )}
              </div>
            </div>
            {cert.description && (
              <div className="px-6 pb-4 border-t dark:border-gray-700 pt-3">
                <p className="text-sm text-gray-600 dark:text-gray-300">{cert.description}</p>
              </div>
            )}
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
            <div className="flex items-center mb-8">
              <BookOpen size={32} className="text-accent mr-3" />
              <h1 className="text-3xl font-bold text-primary dark:text-white">Certificates & Achievements</h1>
            </div>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600 dark:text-gray-300">Manage your certifications and professional achievements</p>
              <Link
                to="/admin/certificates/new"
                className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
              >
                <Plus size={20} className="mr-2" />
                Add Certificate
              </Link>
            </div>
            <CertificatesList />
          </div>
        }
      />
      <Route
        path="/new"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/certificates')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-primary-light"
              >
                <ArrowLeft size={20} className="text-gray-700 dark:text-gray-300" />
              </button>
              <h1 className="text-3xl font-bold text-primary dark:text-white">Add New Certificate</h1>
            </div>
            <CertificateForm onSuccess={() => navigate('/admin/certificates')} />
          </div>
        }
      />
      <Route
        path="/edit/:id"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/certificates')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-primary-light"
              >
                <ArrowLeft size={20} className="text-gray-700 dark:text-gray-300" />
              </button>
              <h1 className="text-3xl font-bold text-primary dark:text-white">Edit Certificate</h1>
            </div>
            <CertificateForm isEditing onSuccess={() => navigate('/admin/certificates')} />
          </div>
        }
      />
    </Routes>
  );
}