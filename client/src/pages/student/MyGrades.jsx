import React, { useState, useEffect } from 'react';
import { getStudentPerformance } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { ChartBarSquareIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline'; // New imports for icons

const MyGrades = () => {
  const [performance, setPerformance] = useState({ grades: [], attendance: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const res = await getStudentPerformance();
        setPerformance(res.data.data);
      } catch (error) {
        console.error("Error fetching performance data.", error);
        toast.error('Error fetching performance data');
      } finally {
        setLoading(false);
      }
    };
    fetchPerformance();
  }, []);

  const statusColor = (status) => {
    switch (status) {
      case 'Present':
        return 'bg-green-100 text-green-800';
      case 'Absent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <DashboardLayout title="My Performance">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">My Performance Overview</h1>
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Grades Section */}
            <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
                <ChartBarSquareIcon className="h-6 w-6 text-blue-500 mr-3" />
                Grades
              </h2>
              <div className="overflow-x-auto">
                {performance.grades.length > 0 ? (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-blue-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Item</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {performance.grades.map(grade => (
                        <tr key={grade._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{grade.course.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{grade.item.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-base font-bold text-gray-800">{grade.grade}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 py-4">No grades found.</p>
                )}
              </div>
            </div>
            
            {/* Attendance Section */}
            <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
              <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
                <ClipboardDocumentListIcon className="h-6 w-6 text-blue-500 mr-3" />
                Attendance
              </h2>
              <div className="overflow-x-auto">
                {performance.attendance.length > 0 ? (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-blue-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {performance.attendance.map(record => (
                        <tr key={record._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.course.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(record.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(record.status)}`}>
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 py-4">No attendance records found.</p>
                )}
              </div>
            </div>
            
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyGrades;