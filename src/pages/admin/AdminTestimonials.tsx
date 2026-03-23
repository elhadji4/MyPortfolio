import { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Trash2, Edit, ArrowLeft, Plus, Check, X, MessageSquare, BookOpen } from 'lucide-react';
import { useTestimonials, useDeleteTestimonial, useUpdateTestimonial } from '../../hooks/useQueries';
import TestimonialForm from '../../components/admin/TestimonialForm';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminTestimonials() {
  const navigate = useNavigate();
  const { data: testimonials = [], isLoading: loading, error: queryError } = useTestimonials();
  const deleteTestimonialMutation = useDeleteTestimonial();
  const updateTestimonialMutation = useUpdateTestimonial();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this testimonial?')) {
      return;
    }

    try {
      await deleteTestimonialMutation.mutateAsync(id);
      setError(null);
    } catch (err) {
      console.error('Error deleting testimonial:', err);
      setError('Failed to delete testimonial');
    }
  };

  const handleApproval = async (id: string, approved: boolean) => {
    try {
      await updateTestimonialMutation.mutateAsync({ id, updates: { approved } });
      setError(null);
    } catch (err) {
      console.error('Error updating testimonial:', err);
      setError('Failed to update testimonial');
    }
  };

  const TestimonialsList = () => {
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
          <p>{error || (queryError as Error)?.message || 'Failed to load testimonials'}</p>
        </div>
      );
    }

    if (testimonials.length === 0) {
      return (
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-8 text-center">
          <MessageSquare size={48} className="mx-auto text-gray-400 dark:text-gray-600 mb-4" />
          <h3 className="text-xl font-medium text-gray-700 dark:text-white mb-4">No testimonials found</h3>
          <p className="text-gray-500 dark:text-gray-300 mb-6">Get started by adding testimonials from your clients and colleagues</p>
          <Link
            to="/admin/testimonials/new"
            className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add Testimonial
          </Link>
        </div>
      );
    }

    // Separate pending and approved testimonials
    const pendingTestimonials = testimonials.filter(t => !t.approved);
    const approvedTestimonials = testimonials.filter(t => t.approved);

    return (
      <div className="space-y-8">
        {pendingTestimonials.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4 text-amber-600 dark:text-amber-400 flex items-center">
              <MessageSquare size={20} className="mr-2" />
              Pending Approval ({pendingTestimonials.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pendingTestimonials.map((testimonial) => (
                <div 
                  key={testimonial.id} 
                  className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl shadow-md p-6"
                >
                  <div className="flex justify-between mb-4">
                    <div className="flex items-center">
                      {testimonial.image ? (
                        <img
                          src={testimonial.image}
                          alt={testimonial.author}
                          className="w-10 h-10 rounded-full object-cover mr-3"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-3">
                          <MessageSquare size={16} className="text-gray-500 dark:text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-gray-800 dark:text-white">{testimonial.author}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{testimonial.role}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleApproval(testimonial.id, true)}
                        className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 p-1 rounded-full hover:bg-green-100 dark:hover:bg-green-900/30"
                        title="Approve"
                      >
                        <Check size={18} />
                      </button>
                      <Link
                        to={`/admin/testimonials/edit/${testimonial.id}`}
                        className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(testimonial.id)}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <blockquote className="italic text-gray-700 dark:text-gray-300 border-l-4 border-amber-300 dark:border-amber-600 pl-3 py-1">
                    "{testimonial.quote}"
                  </blockquote>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold mb-4 text-green-600 dark:text-green-400 flex items-center">
            <Check size={20} className="mr-2" />
            Approved Testimonials ({approvedTestimonials.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {approvedTestimonials.length > 0 ? (
              approvedTestimonials.map((testimonial) => (
                <div 
                  key={testimonial.id} 
                  className="bg-white dark:bg-primary rounded-xl shadow-md p-6"
                >
                  <div className="flex justify-between mb-4">
                    <div className="flex items-center">
                      {testimonial.image ? (
                        <img
                          src={testimonial.image}
                          alt={testimonial.author}
                          className="w-10 h-10 rounded-full object-cover mr-3"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-3">
                          <MessageSquare size={16} className="text-gray-500 dark:text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-gray-800 dark:text-white">{testimonial.author}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{testimonial.role}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleApproval(testimonial.id, false)}
                        className="text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 p-1 rounded-full hover:bg-amber-100 dark:hover:bg-amber-900/30"
                        title="Unapprove"
                      >
                        <X size={18} />
                      </button>
                      <Link
                        to={`/admin/testimonials/edit/${testimonial.id}`}
                        className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(testimonial.id)}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <blockquote className="italic text-gray-700 dark:text-gray-300 border-l-4 border-accent pl-3 py-1">
                    "{testimonial.quote}"
                  </blockquote>
                </div>
              ))
            ) : (
              <div className="col-span-2 bg-white dark:bg-primary rounded-xl p-6 text-center">
                <p className="text-gray-500 dark:text-gray-400">No approved testimonials yet.</p>
              </div>
            )}
          </div>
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
            <div className="flex items-center mb-8">
              <BookOpen size={32} className="text-accent mr-3" />
              <h1 className="text-3xl font-bold text-primary dark:text-white">Testimonials</h1>
            </div>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600 dark:text-gray-300">Manage testimonials from clients and colleagues</p>
              <Link
                to="/admin/testimonials/new"
                className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
              >
                <Plus size={20} className="mr-2" />
                Add Testimonial
              </Link>
            </div>
            <TestimonialsList />
          </div>
        }
      />
      <Route
        path="/new"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/testimonials')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-primary-light"
              >
                <ArrowLeft size={20} className="text-gray-700 dark:text-gray-300" />
              </button>
              <h1 className="text-3xl font-bold text-primary dark:text-white">Add New Testimonial</h1>
            </div>
            <TestimonialForm onSuccess={() => navigate('/admin/testimonials')} />
          </div>
        }
      />
      <Route
        path="/edit/:id"
        element={
          <div>
            <div className="flex items-center mb-6">
              <button
                onClick={() => navigate('/admin/testimonials')}
                className="mr-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-primary-light"
              >
                <ArrowLeft size={20} className="text-gray-700 dark:text-gray-300" />
              </button>
              <h1 className="text-3xl font-bold text-primary dark:text-white">Edit Testimonial</h1>
            </div>
            <TestimonialForm isEditing onSuccess={() => navigate('/admin/testimonials')} />
          </div>
        }
      />
    </Routes>
  );
}