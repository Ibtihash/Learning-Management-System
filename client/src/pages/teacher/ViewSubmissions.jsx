import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getSubmissions, gradeSubmission } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const ViewSubmissions = () => {
  const { assignmentId } = useParams();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [grade, setGrade] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const res = await getSubmissions(assignmentId);
        setSubmissions(res.data.data);
      } catch (error) {
        toast.error('Error fetching submissions');
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [assignmentId]);

  const handleGradeChange = (e) => {
    setGrade(e.target.value);
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    try {
      await gradeSubmission(selectedSubmission, { grade });
      toast.success('Grade submitted successfully');
      const res = await getSubmissions(assignmentId);
      setSubmissions(res.data.data);
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Error submitting grade');
    }
  };

  const openGradeModal = (submission) => {
    setSelectedSubmission(submission._id);
    setGrade(submission.grade || '');
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout title="View Submissions">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Submissions</h1>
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
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {submissions.map((submission) => (
                    <tr key={submission._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{submission.student.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(submission.submittedAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{submission.grade || 'Not Graded'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => openGradeModal(submission)} className="text-indigo-600 hover:text-indigo-900">
                          {submission.grade ? 'Edit Grade' : 'Grade'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Grade Submission</h2>
            <form onSubmit={handleGradeSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Grade</label>
                <input
                  type="number"
                  value={grade}
                  onChange={handleGradeChange}
                  className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>
              <div className="flex items-center justify-end mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 mr-3">Cancel</button>
                <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700">Submit Grade</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ViewSubmissions;