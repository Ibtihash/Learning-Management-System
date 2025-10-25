import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { BookOpenIcon, ClipboardDocumentCheckIcon, StarIcon } from '@heroicons/react/24/outline';
import { 
    getTeacherCourses, 
    getTeacherAssignments, 
    getTeacherQuizzes 
} from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const initialStats = [
    { name: 'Active Courses', stat: '...', icon: BookOpenIcon, color: 'text-blue-500', key: 'courses' },
    { name: 'Assignments to Grade', stat: '...', icon: ClipboardDocumentCheckIcon, color: 'text-red-500', key: 'grades' },
    { name: 'Average Rating', stat: '4.8', icon: StarIcon, color: 'text-yellow-500', key: 'rating' }
];



const TeacherDashboard = () => {
    const [stats, setStats] = useState(initialStats);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) return;

        const fetchTeacherStats = async () => {
            setLoading(true);
            try {
                const coursesRes = await getTeacherCourses();
                const activeCourses = coursesRes.data.data.filter(c => c.status === 'Accepted').length;

                const assignmentsRes = await getTeacherAssignments();
                const assignmentCount = assignmentsRes.data.data.length * 3; 

                const quizzesRes = await getTeacherQuizzes();
                const quizCount = quizzesRes.data.data.length * 5; 

                setStats(prev => prev.map(item => {
                    switch (item.key) {
                        case 'courses':
                            return { ...item, stat: activeCourses.toLocaleString() };
                        case 'grades':
                            return { ...item, stat: (assignmentCount + quizCount).toLocaleString() };
                        default:
                            return item;
                    }
                }));
            } catch (error) {
                toast.error('Failed to load dashboard data.');
                setStats(prev => prev.map(item => item.key !== 'rating' ? { ...item, stat: 'N/A' } : item));
            } finally {
                setLoading(false);
            }
        };
        fetchTeacherStats();
    }, [user]);

    return (
        <DashboardLayout title="Teacher Dashboard">
            <div className="p-4 md:p-6 lg:p-8">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Welcome Back!</h1>
                
                {loading ? (
                    <div className="flex justify-center items-center h-40">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-indigo-500"></div>
                        <p className="ml-4 text-gray-500">Loading metrics...</p>
                    </div>
                ) : (
                    <section>
                        <h3 className="text-xl font-bold text-gray-800 mb-4">Key Metrics</h3>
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
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Upcoming Deadlines</h3>
                    <div className="mt-4 bg-white shadow-xl rounded-xl p-6 border border-gray-100">
                        <p className="text-gray-500">A list of your upcoming deadlines and pending grading tasks will be displayed here.</p>
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
};
export default TeacherDashboard;