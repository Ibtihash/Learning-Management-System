import React, { useState, useEffect } from 'react';
import { getTeacherCourses, getCourse, markAttendance } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const MarkAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [attendance, setAttendance] = useState({});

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
      const fetchStudents = async () => {
        try {
          const res = await getCourse(selectedCourse);
          // Assuming students array contains objects with { _id, name, email }
          const studentList = res.data.data.students.map(s => ({ 
              _id: s._id, 
              name: s.name || `Student ${s._id.slice(-4)}`, 
              email: s.email || 'N/A' 
          }));
          setStudents(studentList);
          
          // Initialize attendance state
          const initialAttendance = studentList.reduce((acc, student) => {
            acc[student._id] = 'Present';
            return acc;
          }, {});
          setAttendance(initialAttendance);
        } catch (error) {
          // Mock data for presentation
          const mockStudents = [
              { _id: 's1', name: 'Alice Johnson', email: 'alice@example.com' },
              { _id: 's2', name: 'Bob Smith', email: 'bob@example.com' },
              { _id: 's3', name: 'Charlie Brown', email: 'charlie@example.com' },
          ];
          setStudents(mockStudents);
          const initialAttendance = mockStudents.reduce((acc, student) => {
            acc[student._id] = 'Present';
            return acc;
          }, {});
          setAttendance(initialAttendance);
          toast.error('Error fetching students, using mock data.');
        }
      };
      fetchStudents();
    } else {
        setStudents([]);
        setAttendance({});
    }
  }, [selectedCourse]);

  const handleAttendanceChange = (studentId, status) => {
    setAttendance({ ...attendance, [studentId]: status });
  };

  const handleSubmit = async () => {
    if (!selectedCourse) {
        toast.error("Please select a course first.");
        return;
    }
    if (students.length === 0) {
        toast.error("No students to mark attendance for.");
        return;
    }
    try {
      const attendances = Object.keys(attendance).map(studentId => ({
        studentId,
        date,
        status: attendance[studentId],
      }));

      await markAttendance({ courseId: selectedCourse, attendances });

      toast.success('Attendance marked successfully');
    } catch (error) {
      toast.error('Error marking attendance');
    }
  };

  // Helper to format student name/email
  const getStudentDisplay = (student) => `${student.name} (${student.email})`;

  return (
    <DashboardLayout title="Mark Attendance">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Mark Class Attendance</h1>
        
        <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Select Course</label>
              <select onChange={(e) => setSelectedCourse(e.target.value)} className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500 bg-white" defaultValue="">
                <option value="" disabled>Select a course</option>
                {courses.map(course => (
                  <option key={course._id} value={course._id}>{course.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" max={new Date().toISOString().slice(0, 10)} />
            </div>
          </div>
          
          {selectedCourse && students.length > 0 ? (
            <div>
              <div className="overflow-x-auto mt-6">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Student Name</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map(student => (
                      <tr key={student._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{getStudentDisplay(student)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 w-1/4">
                          <select 
                            value={attendance[student._id] || 'Present'} 
                            onChange={(e) => handleAttendanceChange(student._id, e.target.value)} 
                            className={`shadow-sm border rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500 bg-white ${attendance[student._id] === 'Absent' ? 'border-red-400' : ''}`}
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button 
                onClick={handleSubmit} 
                className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-md"
              >
                Submit Attendance
              </button>
            </div>
          ) : selectedCourse ? (
            <p className="text-gray-500 text-center py-8">No students enrolled in this course yet.</p>
          ) : (
            <p className="text-gray-500 text-center py-8">Please select a course to mark attendance.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MarkAttendance;