import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getQuizSubmissions } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const ViewQuizSubmissions = () => {
  const { quizId } = useParams();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const res = await getQuizSubmissions(quizId);
        setSubmissions(res.data.data);
      } catch (error) {
        toast.error('Error fetching submissions');
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [quizId]);

  return (
    <DashboardLayout title="View Quiz Submissions">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Quiz Submissions</h1>
        <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-indigo-500"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Submitted At</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Grade</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {submissions.map((submission) => (
                    <tr key={submission._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{submission.student.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(submission.submittedAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{submission.grade}%</td>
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

export default ViewQuizSubmissions;