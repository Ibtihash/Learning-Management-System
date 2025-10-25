import React, { useEffect, useState } from 'react';
import { getTeacherCourses, respondToCourseOffer } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const ManageTeacherCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await getTeacherCourses();
      setCourses(res.data.data);
    } catch (error) {
      toast.error('Error fetching courses');
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async (id, status) => {
    try {
      await respondToCourseOffer(id, status);
      toast.success(`Course ${status.toLowerCase()}ed`);
      fetchCourses();
    } catch (error) {
      toast.error('Error responding to course offer');
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case 'Accepted':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <DashboardLayout title="My Courses">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">My Assigned Courses</h1>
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
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {courses.map((course) => (
                    <tr key={course._id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{course.code}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(course.status)}`}>
                          {course.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {course.status === 'Pending' ? (
                          <>
                            <button onClick={() => handleResponse(course._id, 'Accepted')} className="text-green-600 hover:text-green-900 mr-4 transition-colors duration-200 p-1 rounded-full hover:bg-green-50" title="Accept Course">
                              <CheckCircleIcon className="h-6 w-6" />
                            </button>
                            <button onClick={() => handleResponse(course._id, 'Rejected')} className="text-red-600 hover:text-red-900 transition-colors duration-200 p-1 rounded-full hover:bg-red-50" title="Reject Course">
                              <XCircleIcon className="h-6 w-6" />
                            </button>
                          </>
                        ) : (
                            <span className="text-gray-400 text-sm">{course.status}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManageTeacherCourses;