import React, { useState, useEffect } from 'react';
import { 
    getTeacherAssignments, 
    getSubmissions, 
    gradeSubmission, 
    getQuizSubmissions, 
    gradeQuizSubmission 
} from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { StarIcon, ClipboardDocumentListIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';



const ManageTeacherGrades = () => {
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]); 
  const [activeTab, setActiveTab] = useState('assignments'); 
  
  const [selectedItem, setSelectedItem] = useState(null); 
  const [submissions, setSubmissions] = useState([]);
  
  const [currentSubmission, setCurrentSubmission] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ grade: '', feedback: '' });

  const mockAssignmentSubmissions = [
    { _id: 'sub1', student: { name: 'Alice Johnson' }, filePath: 'link/to/alice.pdf', grade: '95', feedback: 'Excellent work!', submissionDate: new Date().toISOString(), type: 'assignment' },
    { _id: 'sub2', student: { name: 'Bob Smith' }, filePath: 'link/to/bob.zip', grade: '', feedback: '', submissionDate: new Date(Date.now() - 86400000).toISOString(), type: 'assignment' },
  ];
  const mockQuizSubmissions = [
    { _id: 'qsub1', student: { name: 'Charlie Brown' }, answers: ['A', 'B', 'C'], grade: '70', feedback: 'Needs review.', submissionDate: new Date().toISOString(), type: 'quiz' },
    { _id: 'qsub2', student: { name: 'Diana Prince' }, answers: ['B', 'A', 'A'], grade: '', feedback: '', submissionDate: new Date(Date.now() - 86400000).toISOString(), type: 'quiz' },
  ];

  useEffect(() => {
    const fetchTeacherItems = async () => {
        try {
            const assignmentRes = await getTeacherAssignments();
            setAssignments(assignmentRes.data.data);
            
        } catch (error) {
            toast.error('Error fetching teacher items');
            setAssignments([
                { _id: 'as1', title: 'Assignment 1', course: { name: 'Calculus I' } },
                { _id: 'as2', title: 'Project Proposal', course: { name: 'Advanced React' } }
            ]);
            setQuizzes([
                { _id: 'qz1', title: 'Calculus Midterm Quiz', course: { name: 'Calculus I' } },
                { _id: 'qz2', title: 'React Hooks Quiz', course: { name: 'Advanced React' } }
            ]);
        }
    };
    fetchTeacherItems();
  }, []);

  useEffect(() => {
    const fetchSubmissions = async () => {
        if (!selectedItem) {
            setSubmissions([]);
            return;
        }

        try {
            if (activeTab === 'assignments') {
                const res = await getSubmissions(selectedItem);
                setSubmissions(res.data.data.map(s => ({ ...s, type: 'assignment' })));
            } else if (activeTab === 'quizzes') {
                const res = await getQuizSubmissions(selectedItem);
                setSubmissions(res.data.data.map(s => ({ ...s, type: 'quiz' })));
            }
        } catch (error) {
            if (activeTab === 'assignments') {
                setSubmissions(mockAssignmentSubmissions);
            } else {
                setSubmissions(mockQuizSubmissions);
            }
        }
    };
    fetchSubmissions();
  }, [selectedItem, activeTab]);

  const handleGrade = (submission) => {
    setCurrentSubmission(submission);
    setFormData({ 
        grade: submission.grade || '', 
        feedback: submission.feedback || '',
        studentAnswers: submission.answers || ['No answers found'],
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentSubmission.type === 'assignment') {
        await gradeSubmission(currentSubmission._id, { grade: formData.grade, feedback: formData.feedback });
      } else if (currentSubmission.type === 'quiz') {
        await gradeQuizSubmission(currentSubmission._id, { grade: formData.grade, feedback: formData.feedback });
      }

      toast.success('Submission graded successfully');
      
      setSubmissions(prev => prev.map(sub => sub._id === currentSubmission._id ? { ...sub, grade: formData.grade, feedback: formData.feedback } : sub));
      
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Error grading submission');
    }
  };
  
  const getGradeColor = (grade) => {
    if (!grade) return 'text-gray-500 bg-gray-100';
    const num = parseFloat(String(grade).replace(/[^0-9.]/g, ''));
    if (num >= 90) return 'text-green-800 bg-green-100';
    if (num >= 80) return 'text-blue-800 bg-blue-100';
    if (num >= 70) return 'text-yellow-800 bg-yellow-100';
    return 'text-red-800 bg-red-100';
  };
  
  const itemsToSelect = activeTab === 'assignments' ? assignments : quizzes;
  const selectedItemLabel = itemsToSelect.find(item => item._id === selectedItem)?.title || 'Select Item';

  return (
    <DashboardLayout title="Grade Submissions">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Grade Student Work</h1>
        
        {/* Tab Navigation */}
        <div className="flex space-x-4 mb-6 border-b border-gray-200">
            <button 
                onClick={() => { setActiveTab('assignments'); setSelectedItem(null); setSubmissions([]); }}
                className={`py-2 px-4 text-lg font-semibold border-b-2 transition-colors ${activeTab === 'assignments' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
                <ClipboardDocumentListIcon className="h-5 w-5 inline mr-2"/> Assignments
            </button>
            <button 
                onClick={() => { setActiveTab('quizzes'); setSelectedItem(null); setSubmissions([]); }}
                className={`py-2 px-4 text-lg font-semibold border-b-2 transition-colors ${activeTab === 'quizzes' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
                <QuestionMarkCircleIcon className="h-5 w-5 inline mr-2"/> Quizzes
            </button>
        </div>

        <div className="bg-white shadow-xl rounded-xl p-6 mb-8 border border-gray-100 max-w-lg">
          <label className="block text-gray-700 text-sm font-bold mb-2">Select {activeTab === 'assignments' ? 'Assignment' : 'Quiz'}</label>
          <select 
            onChange={(e) => setSelectedItem(e.target.value)} 
            className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            defaultValue=""
          >
            <option value="" disabled>Select an item to grade</option>
            {itemsToSelect.map(item => (
              <option key={item._id} value={item._id}>{item.title} ({item.course.name})</option>
            ))}
          </select>
        </div>

        {selectedItem && (
          <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Submissions for: {selectedItemLabel}</h2>
            {submissions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Student Name</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Submitted At</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Current Grade</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {submissions.map(submission => (
                      <tr key={submission._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{submission.student.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(submission.submittedAt).toLocaleString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {submission.isLate && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Late</span>}
                          {!submission.isLate && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">On Time</span>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getGradeColor(submission.grade)}`}>
                                {submission.grade || 'Ungraded'}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button 
                            onClick={() => handleGrade(submission)} 
                            className="text-indigo-600 hover:text-indigo-900 font-semibold p-2 rounded-md hover:bg-indigo-50 flex items-center justify-end"
                          >
                            <StarIcon className="h-5 w-5 mr-1" />
                            {submission.grade ? 'Edit Grade' : 'Grade'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
                <p className="text-gray-500 py-4">No submissions found for this {activeTab === 'assignments' ? 'assignment' : 'quiz'} yet.</p>
            )}
          </div>
        )}
        
        {/* Grading Modal */}
        {isModalOpen && currentSubmission && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
              <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Grade {currentSubmission.type === 'assignment' ? 'Assignment' : 'Quiz'}</h2>
              <p className="text-sm text-gray-600 mb-4">Student: <span className="font-semibold">{currentSubmission.student.name}</span></p>
              
              {currentSubmission.type === 'assignment' && (
                <div className="mb-6 bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-bold text-gray-800 mb-2">Student Submission</h3>
                    <p className="text-sm text-gray-700 mb-2">
                        File: <span className="font-mono">{currentSubmission.filePath}</span>
                    </p>
                    <a href={currentSubmission.filePath} target="_blank" rel="noopener noreferrer" className="inline-block bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        View Submission
                    </a>
                    <p className="text-xs text-gray-500 mt-2">
                        Click the button to view the student's submission. Then, enter the grade and feedback below.
                    </p>
                </div>
              )}
              
              {currentSubmission.type === 'quiz' && (
                <div className="mb-6 bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-bold text-gray-800 mb-2">Student Answers:</h3>
                    <ul className="list-disc list-inside text-sm text-gray-700">
                        {formData.studentAnswers.map((answer, index) => (
                            <li key={index}>**Q{index + 1}:** {answer}</li>
                        ))}
                    </ul>
                    <p className="text-xs text-red-500 mt-2">Note: Auto-grading and correct answers logic should be implemented server-side.</p>
                </div>
              )}
              
              <form onSubmit={handleFormSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="grade">Grade (e.g., 95, A, 70%)</label>
                  <input 
                    type="text" 
                    name="grade" 
                    value={formData.grade} 
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })} 
                    className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" 
                    required 
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="feedback">Feedback</label>
                  <textarea 
                    name="feedback" 
                    value={formData.feedback} 
                    onChange={(e) => setFormData({ ...formData, feedback: e.target.value })} 
                    rows="4"
                    className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" 
                  />
                </div>
                
                <div className="flex items-center justify-end mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 mr-3">Cancel</button>
                  <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700">Save Grade</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ManageTeacherGrades;