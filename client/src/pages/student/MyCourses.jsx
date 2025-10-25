import React, { useEffect, useState } from 'react';
import { getCourses, enrollCourse, getStudentCourses } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const MyCourses = () => {
  const [allCourses, setAllCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(null);

  useEffect(() => {
    fetchAllCourses();
    fetchEnrolledCourses();
  }, []);

  const fetchAllCourses = async () => {
    try {
      const res = await getCourses();
      setAllCourses(res.data.data.filter(c => c.status === 'Accepted'));
    } catch (error) {
      toast.error('Error fetching courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const res = await getStudentCourses();
      setEnrolledCourses(res.data.data.map(c => c._id));
    } catch (error) {
      toast.error('Error fetching enrolled courses');
    }
  };

  const handleEnroll = async (courseId) => {
    setIsEnrolling(courseId);
    try {
      await enrollCourse(courseId);
      toast.success('Enrolled in course successfully');
      fetchEnrolledCourses();
    } catch (error) {
      toast.error('Error enrolling in course');
    } finally {
      setIsEnrolling(null);
    }
  };

  const myEnrolledCourses = allCourses.filter(course => enrolledCourses.includes(course._id));
  const availableCourses = allCourses.filter(course => !enrolledCourses.includes(course._id));

  return (
    <DashboardLayout title="My Courses">
      <div className="p-4 md:p-6 lg:p-8">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
          </div>
        ) : (
          <>
            <div className="mb-12">
              <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">My Enrolled Courses</h1>
              {myEnrolledCourses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myEnrolledCourses.map(course => (
                    <div key={course._id} className="bg-white shadow-xl rounded-xl p-6 border border-gray-100 transform hover:shadow-2xl transition-all duration-300">
                      <h2 className="text-xl font-bold text-gray-800 mb-2 truncate">{course.name}</h2>
                      <p className="text-sm font-medium text-indigo-600 mb-3">{course.code}</p>
                      <p className="text-gray-600 mb-4 h-20 overflow-y-auto text-sm">{course.description}</p>
                      <p className="text-xs text-gray-500 mb-4">Instructor: <span className="font-semibold">{course.teacher.name}</span></p>
                      <button className="w-full bg-green-500 text-white py-2 rounded-lg cursor-default text-sm font-medium shadow-md">Currently Enrolled</button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 bg-white p-6 rounded-xl shadow-md">You are not enrolled in any courses yet. Check the available courses below!</p>
              )}
            </div>

            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Available Courses</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableCourses.map(course => (
                  <div key={course._id} className="bg-white shadow-xl rounded-xl p-6 border border-gray-100 transform hover:shadow-2xl transition-all duration-300">
                    <h2 className="text-xl font-bold text-gray-800 mb-2 truncate">{course.name}</h2>
                    <p className="text-sm font-medium text-indigo-600 mb-3">{course.code}</p>
                    <p className="text-gray-600 mb-4 h-20 overflow-y-auto text-sm">{course.description}</p>
                    <p className="text-xs text-gray-500 mb-4">Instructor: <span className="font-semibold">{course.teacher.name}</span></p>
                    <button 
                      onClick={() => handleEnroll(course._id)} 
                      className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-300 disabled:bg-indigo-400 text-sm font-medium shadow-md"
                      disabled={isEnrolling === course._id}
                    >
                      {isEnrolling === course._id ? 'Enrolling...' : 'Enroll Now'}
                    </button>
                  </div>
                ))}
              </div>
              {availableCourses.length === 0 && myEnrolledCourses.length > 0 && (
                <p className="text-gray-500 bg-white p-6 rounded-xl shadow-md">You are already enrolled in all available courses.</p>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyCourses;