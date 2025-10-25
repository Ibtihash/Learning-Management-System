import React, { useState, useEffect } from 'react';
import { getStudentCourses, getStudentQuizzes, submitQuiz } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const MyQuizzes = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [quizzes, setQuizzes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await getStudentCourses();
        setCourses(res.data.data);
      } catch (error) {
        toast.error('Error fetching courses');
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      const fetchQuizzes = async () => {
        try {
          const res = await getStudentQuizzes(selectedCourse);
          setQuizzes(res.data.data);
        } catch (error) {
          setQuizzes([]);
        }
      };
      fetchQuizzes();
    }
  }, [selectedCourse]);

  const handleOpenModal = (quiz) => {
    setCurrentQuiz(quiz);
    setAnswers(quiz.questions.map(() => ''));
    setIsModalOpen(true);
  };

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const submissionData = { answers: currentQuiz.questions.map((q, i) => ({ questionIndex: i, selectedOption: answers[i] })) };
      const res = await submitQuiz(currentQuiz._id, submissionData);
      setSubmissionResult(res.data.data);
      setIsResultModalOpen(true);
      toast.success('Quiz submitted successfully');
      setIsModalOpen(false);
      
      const fetchQuizzes = async () => {
        try {
          const res = await getStudentQuizzes(selectedCourse);
          setQuizzes(res.data.data);
        } catch (error) {
          setQuizzes([]);
        }
      };
      fetchQuizzes();

    } catch (error) {
      toast.error('Error submitting quiz');
    }
  };
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };


  return (
    <DashboardLayout title="My Quizzes">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">My Quizzes</h1>
        
        <div className="bg-white shadow-xl rounded-xl p-6 mb-8 border border-gray-100">
          <label className="block text-gray-700 text-sm font-bold mb-2">Select Course</label>
          <select 
            onChange={(e) => setSelectedCourse(e.target.value)} 
            className="shadow-sm border border-gray-300 rounded-lg w-full max-w-md py-2 px-3 text-gray-700 leading-tight focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            defaultValue=""
          >
            <option value="" disabled>Select a course to view quizzes</option>
            {courses.map(course => (
              <option key={course._id} value={course._id}>{course.name}</option>
            ))}
          </select>
        </div>
        
        {selectedCourse && (
          <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Quizzes for Selected Course</h2>
            {quizzes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {quizzes.map(quiz => (
                      <tr key={quiz._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{quiz.title}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(quiz.status)}`}>
                                {quiz.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button 
                            onClick={() => handleOpenModal(quiz)} 
                            className={`font-semibold p-2 rounded-md transition-colors ${quiz.status === 'Completed' ? 'text-gray-500 hover:bg-gray-100' : 'text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50'}`}
                          >
                            {quiz.status === 'Completed' ? 'Review' : 'Attempt'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
                <p className="text-gray-500 py-4">No quizzes found for this course.</p>
            )}
          </div>
        )}
        
        {/* Quiz Modal */}
        {isModalOpen && currentQuiz && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh]">
              <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">{currentQuiz.title}</h2>
              <form onSubmit={handleFormSubmit} className="space-y-6 overflow-y-auto max-h-[70vh] pr-4">
                {currentQuiz.questions.map((question, qIndex) => (
                    <div key={qIndex} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                        <p className="font-semibold text-lg mb-3 text-gray-800">
                            {qIndex + 1}. {question.questionText}
                        </p>
                        
                        {question.options.length > 0 ? (
                            <div className="space-y-2">
                                {question.options.map((option, oIndex) => (
                                    <label key={oIndex} className="flex items-center text-gray-700 cursor-pointer hover:bg-white p-2 rounded-md transition-colors">
                                        <input 
                                            type="radio" 
                                            name={`question-${qIndex}`} 
                                            value={option} 
                                            checked={answers[qIndex] === option}
                                            onChange={(e) => handleAnswerChange(qIndex, e.target.value)} 
                                            className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                                            required
                                        />
                                        <span className="ml-3 text-sm">{option}</span>
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <textarea 
                                rows="3" 
                                value={answers[qIndex]}
                                onChange={(e) => handleAnswerChange(qIndex, e.target.value)}
                                className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Your answer..."
                                required
                            />
                        )}
                    </div>
                ))}
                
                <div className="flex items-center justify-end pt-4 border-t mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 mr-3">Cancel</button>
                  <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700">Submit Quiz</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Result Modal */}
        {isResultModalOpen && submissionResult && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Quiz Result</h2>
              <div className="text-center">
                <p className="text-lg text-gray-600">You scored</p>
                <p className="text-5xl font-bold text-indigo-600 my-4">{submissionResult.grade}%</p>
              </div>
              <div className="flex justify-end mt-6">
                <button onClick={() => setIsResultModalOpen(false)} className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700">Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyQuizzes;