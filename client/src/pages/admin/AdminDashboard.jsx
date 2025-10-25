import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { UsersIcon, BookOpenIcon, AcademicCapIcon, ChartBarSquareIcon } from '@heroicons/react/24/outline';
import { getUsers, getCourses } from '../../services/api'; 
import toast from 'react-hot-toast';

const initialStats = [
  { name: 'Total Students', stat: '...', icon: AcademicCapIcon, color: 'text-blue-500', key: 'students' },
  { name: 'Total Teachers', stat: '...', icon: UsersIcon, color: 'text-green-500', key: 'teachers' },
  { name: 'Total Courses', stat: '...', icon: BookOpenIcon, color: 'text-yellow-500', key: 'courses' },
  { name: 'System Health', stat: 'Excellent', icon: ChartBarSquareIcon, color: 'text-indigo-500', key: 'health' },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      setLoading(true);
      try {
        // NOTE: Assume getUsers returns all users
        const usersRes = await getUsers();
        const allUsers = usersRes.data.data;
        const students = allUsers.filter(u => u.role === 'student').length;
        const teachers = allUsers.filter(u => u.role === 'teacher').length;

        // NOTE: Assume getCourses returns all courses
        const coursesRes = await getCourses();
        const courseCount = coursesRes.data.data.length;

        setStats(prev => prev.map(item => {
          switch (item.key) {
            case 'students':
              return { ...item, stat: students.toLocaleString() };
            case 'teachers':
              return { ...item, stat: teachers.toLocaleString() };
            case 'courses':
              return { ...item, stat: courseCount.toLocaleString() };
            default:
              return item;
          }
        }));
      } catch (error) {
        toast.error('Failed to load dashboard data.');
        // Fallback to initial stats or 0
        setStats(prev => prev.map(item => item.key !== 'health' ? { ...item, stat: 'N/A' } : item));
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6">System Overview</h1>
        
        {loading ? (
            <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-indigo-500"></div>
                <p className="ml-4 text-gray-500">Loading metrics...</p>
            </div>
        ) : (
            <dl className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => (
                <div key={item.name} className="px-5 py-6 bg-white shadow-xl rounded-xl overflow-hidden border border-gray-100 transition-shadow hover:shadow-2xl">
                <dt className="text-sm font-medium text-gray-500 truncate flex items-center">
                    <item.icon className={`h-6 w-6 ${item.color} mr-3`} />
                    {item.name}
                </dt>
                <dd className="mt-2 text-3xl font-extrabold text-gray-900">{item.stat}</dd>
                </div>
            ))}
            </dl>
        )}

        <section className="mt-10">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
          <div className="mt-4 bg-white shadow-xl rounded-xl p-6 border border-gray-100">
            <ul className="space-y-3 text-gray-700">
                <li className="p-3 border-b border-gray-100 last:border-b-0">New user **Jane Doe (Student)** registered.</li>
                <li className="p-3 border-b border-gray-100 last:border-b-0">Course **Advanced React** updated by Admin.</li>
                <li className="p-3 border-b border-gray-100 last:border-b-0">Teacher **John Smith** accepted **Calculus I** assignment.</li>
            </ul>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;