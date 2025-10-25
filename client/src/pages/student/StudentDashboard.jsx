import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { BookOpenIcon, ClipboardDocumentListIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { getStudentCourses, getStudentAssignments } from '../../services/api';
import toast from 'react-hot-toast';

const initialStats = [
    { name: 'Enrolled Courses', stat: '...', icon: BookOpenIcon, color: 'text-blue-500', key: 'courses' },
    { name: 'Pending Assignments', stat: '...', icon: ClipboardDocumentListIcon, color: 'text-yellow-500', key: 'pending' },
    { name: 'Completed Courses', stat: '...', icon: CheckCircleIcon, color: 'text-green-500', key: 'completed' }
];

const StudentDashboard = () => {
    const [stats, setStats] = useState(initialStats);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStudentStats = async () => {
            setLoading(true);
            try {
                // Fetch Enrolled Courses
                const coursesRes = await getStudentCourses();
                const enrolledCourses = coursesRes.data.data;
                const enrolledCount = enrolledCourses.length;

                // Fetch Assignments for each course
                let allAssignments = [];
                for (const course of enrolledCourses) {
                    const assignmentsRes = await getStudentAssignments(course._id);
                    allAssignments = [...allAssignments, ...assignmentsRes.data.data];
                }

                // NOTE: Assume 'Submitted' is a status in your backend
                const pendingCount = allAssignments.filter(a => a.status !== 'Submitted').length;
                
                // NOTE: Placeholder for completed courses count, requires more complex logic
                const completedCount = 0; 

                setStats(prev => prev.map(item => {
                    switch (item.key) {
                        case 'courses':
                            return { ...item, stat: enrolledCount.toLocaleString() };
                        case 'pending':
                            return { ...item, stat: pendingCount.toLocaleString() };
                        case 'completed':
                            return { ...item, stat: completedCount.toLocaleString() };
                        default:
                            return item;
                    }
                }));
            } catch (error) {
                toast.error('Failed to load dashboard data.');
                setStats(prev => prev.map(item => ({ ...item, stat: 'N/A' })));
            } finally {
                setLoading(false);
            }
        };
        fetchStudentStats();
    }, []);
    
    return (
        <DashboardLayout title="Student Dashboard">
            <div className="p-4 md:p-6 lg:p-8">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Welcome Back!</h1>
                
                {loading ? (
                    <div className="flex justify-center items-center h-40">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-indigo-500"></div>
                        <p className="ml-4 text-gray-500">Loading metrics...</p>
                    </div>
                ) : (
                    <section>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">My Progress Snapshot</h3>
                        <dl className="mt-3 grid grid-cols-1 gap-6 sm:grid-cols-3">
                        {stats.map(function(item) {
                            return (
                            <div key={item.name} className="px-5 py-6 bg-white shadow-xl rounded-xl overflow-hidden border border-gray-100 transition-shadow hover:shadow-2xl">
                                <dt className="text-sm font-medium text-gray-500 truncate flex items-center">
                                    <item.icon className={`h-6 w-6 ${item.color} mr-3`} />
                                    {item.name}
                                </dt>
                                <dd className="mt-2 text-4xl font-extrabold text-gray-900">{item.stat}</dd>
                            </div>
                            );
                        })}
                        </dl>
                    </section>
                )}

                <section className="mt-10">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">My Assignments</h3>
                    <div className="mt-4 bg-white shadow-xl rounded-xl p-6 border border-gray-100">
                        <p className="text-gray-500">A list of your assignments and their due dates will be shown here.</p>
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
};
export default StudentDashboard;