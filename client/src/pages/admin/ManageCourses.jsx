import React, { useEffect, useState } from 'react';
import { getCourses, createCourse, updateCourse, deleteCourse, getUsers } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    teacher: '',
  });

  useEffect(() => {
    fetchCourses();
    fetchTeachers();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await getCourses();
      setCourses(res.data.data);
    } catch (error) {
      toast.error('Error fetching courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await getUsers();
      setTeachers(res.data.data.filter(user => user.role === 'teacher'));
    } catch (error) {
      toast.error('Error fetching teachers');
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (currentCourse) {
        await updateCourse(currentCourse._id, formData);
        toast.success('Course updated successfully');
      } else {
        await createCourse(formData);
        toast.success('Course created successfully');
      }
      fetchCourses();
      closeModal();
    } catch (error) {
      toast.error('Error saving course');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openModal = (course = null) => {
    setCurrentCourse(course);
    if (course) {
      setFormData({
        name: course.name,
        code: course.code,
        description: course.description,
        teacher: course.teacher?._id || '',
      });
    } else {
      setFormData({
        name: '',
        code: '',
        description: '',
        teacher: '',
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentCourse(null);
  };

  const openDeleteModal = (course) => {
    setCourseToDelete(course);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setCourseToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleDelete = async () => {
    if (courseToDelete) {
      try {
        await deleteCourse(courseToDelete._id);
        toast.success('Course deleted successfully');
        fetchCourses();
        closeDeleteModal();
      } catch (error) {
        toast.error('Error deleting course');
      }
    }
  };

  return (
    <DashboardLayout title="Manage Courses">
      <div className="p-4 md:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-extrabold text-gray-900">Manage Courses</h1>
          <button
            onClick={() => openModal()}
            className="flex items-center bg-indigo-600 text-white px-5 py-2 rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-300 font-medium"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Course
          </button>
        </div>
        <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Code</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Teacher</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {courses.map((course) => (
                    <tr key={course._id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{course.code}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{course.teacher?.name || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => openModal(course)} className="text-indigo-600 hover:text-indigo-900 mr-4 transition-colors duration-200 p-1 rounded-full hover:bg-indigo-50">
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        <button onClick={() => openDeleteModal(course)} className="text-red-600 hover:text-red-900 transition-colors duration-200 p-1 rounded-full hover:bg-red-50">
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal for Add/Edit Course */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg transform transition-all duration-300 scale-100">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">{currentCourse ? 'Edit Course' : 'Add Course'}</h2>
              <form onSubmit={handleFormSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow" required />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="code">Code</label>
                  <input type="text" name="code" value={formData.code} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow" required />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow" required />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="teacher">Teacher</label>
                  <select name="teacher" value={formData.teacher} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow bg-white" required>
                    <option value="">Select a teacher</option>
                    {teachers.map(teacher => (
                      <option key={teacher._id} value={teacher._id}>{teacher.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-end mt-6">
                  <button type="button" onClick={closeModal} className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 mr-3 transition-colors duration-300">Cancel</button>
                  <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-300 disabled:bg-indigo-400" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-sm transform transition-all duration-300 scale-100">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">Confirm Deletion</h2>
              <p className="text-gray-600 mb-6">Are you sure you want to permanently delete the course "<span className="font-semibold text-indigo-600">{courseToDelete?.name}</span>"? This action cannot be undone.</p>
              <div className="flex items-center justify-end">
                <button type="button" onClick={closeDeleteModal} className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 mr-3 transition-colors duration-300">Cancel</button>
                <button type="button" onClick={handleDelete} className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 transition-colors duration-300">Delete</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
 
export default ManageCourses;