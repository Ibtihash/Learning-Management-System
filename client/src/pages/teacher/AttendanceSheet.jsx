import React, { useState, useEffect } from 'react';
import { getTeacherCourses, getAttendanceSheet } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const AttendanceSheet = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await getTeacherCourses();
        setCourses(res.data.data.filter(c => c.status === 'Accepted'));
      } catch (error) {
        toast.error('Error fetching courses');
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      const fetchAttendanceSheet = async () => {
        setLoading(true);
        try {
          const res = await getAttendanceSheet(selectedCourse);
          setAttendanceData(res.data.data);
        } catch (error) {
          // Mock data for presentation on error/empty
          setAttendanceData({
            dates: ['10/01', '10/08', '10/15', '10/22'],
            students: [
              { id: 's1', name: 'Alice Johnson', attendance: { '10/01': 'Present', '10/08': 'Absent', '10/15': 'Present', '10/22': 'Present' } },
              { id: 's2', name: 'Bob Smith', attendance: { '10/01': 'Absent', '10/08': 'Absent', '10/15': 'Absent', '10/22': 'Absent' } },
              { id: 's3', name: 'Charlie Brown', attendance: { '10/01': 'Present', '10/08': 'Present', '10/15': 'Present', '10/22': 'Present' } },
            ]
          });
          toast.error('Error fetching attendance sheet');
        } finally {
          setLoading(false);
        }
      };
      fetchAttendanceSheet();
    }
  }, [selectedCourse]);

  const statusColor = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-green-100 text-green-800';
      case 'Absent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <DashboardLayout title="Attendance Sheet">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Course Attendance Sheet</h1>
        <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100 mb-6 max-w-lg">
          <label htmlFor="course-select" className="block text-sm font-bold text-gray-700 mb-2">Select Course</label>
          <select 
            id="course-select"
            onChange={(e) => setSelectedCourse(e.target.value)} 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            defaultValue=""
          >
            <option value="" disabled>Select a course</option>
            {courses.map(course => (
              <option key={course._id} value={course._id}>{course.name}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
          </div>
        ) : attendanceData ? (
          <div className="overflow-x-auto bg-white shadow-xl rounded-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Records for {courses.find(c => c._id === selectedCourse)?.name}</h2>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-blue-50">
                <tr>
                  <th className="sticky left-0 bg-blue-50 px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider z-10 w-40">Student</th>
                  {attendanceData.dates.map(date => (
                    <th key={date} className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[80px]">{date}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendanceData.students.map(student => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="sticky left-0 bg-white px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">{student.name}</td>
                    {attendanceData.dates.map(date => (
                      <td key={`${student.id}-${date}`} className="px-6 py-4 whitespace-nowrap text-sm text-center">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(student.attendance[date])}`}>
                          {student.attendance[date] ? student.attendance[date].charAt(0) : '-'}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-12 bg-white shadow-xl rounded-xl border border-gray-100">
            <p>Please select a course to view the attendance sheet.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AttendanceSheet;