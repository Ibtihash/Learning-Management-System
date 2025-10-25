import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTeacherCourses, getTeacherQuizzes, uploadQuiz, updateQuiz, deleteQuiz } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { PlusIcon, TrashIcon, QuestionMarkCircleIcon, PencilIcon } from '@heroicons/react/24/outline';

const ManageQuizzes = () => {
  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]); // State for listing quizzes
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [formData, setFormData] = useState({
    course: '',
    title: '',
    description: '',
    timeLimit: 60,
    dueDate: '',
    questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }],
  });

  useEffect(() => {
    fetchCourses();
    fetchQuizzes(); // Fetch list of existing quizzes
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await getTeacherCourses();
      setCourses(res.data.data.filter(c => c.status === 'Accepted'));
    } catch (error) {
      toast.error('Error fetching courses');
    }
  };

  const fetchQuizzes = async () => {
      setLoading(true);
      try {
          const res = await getTeacherQuizzes();
          setQuizzes(res.data.data);
      } catch (error) {
          toast.error('Error fetching quizzes');
      } finally {
          setLoading(false);
      }
  };


  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleQuestionChange = (index, e) => {
    const newQuestions = [...formData.questions];
    newQuestions[index][e.target.name] = e.target.value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleOptionChange = (qIndex, oIndex, e) => {
    const newQuestions = [...formData.questions];
    newQuestions[qIndex].options[oIndex] = e.target.value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const removeQuestion = (index) => {
    const newQuestions = formData.questions.filter((_, i) => i !== index);
    setFormData({ ...formData, questions: newQuestions });
  };

  const addQuestion = () => {
    setFormData({ ...formData, questions: [...formData.questions, { questionText: '', options: ['', '', '', ''], correctAnswer: '' }] });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingQuizId) {
        await updateQuiz(editingQuizId, formData);
        toast.success('Quiz updated successfully');
      } else {
        await uploadQuiz(formData);
        toast.success('Quiz uploaded successfully');
      }
      fetchQuizzes(); // Refresh list
      closeModal();
    } catch (error) {
      toast.error(`Error ${editingQuizId ? 'updating' : 'uploading'} quiz`);
    }
  };

  const openModal = (quiz = null) => {
    if (quiz) {
      setEditingQuizId(quiz._id);
      setFormData({
        course: quiz.course._id,
        title: quiz.title,
        description: quiz.description,
        timeLimit: quiz.timeLimit,
        dueDate: quiz.dueDate ? new Date(quiz.dueDate).toISOString().split('T')[0] : '',
        questions: quiz.questions,
      });
    } else {
      setEditingQuizId(null);
      setFormData({
          course: courses[0]?._id || '',
          title: '',
          description: '',
          timeLimit: 60,
          dueDate: '',
          questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }],
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingQuizId(null);
  };

  const handleDeleteQuiz = async (quizId) => {
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      try {
        await deleteQuiz(quizId);
        setQuizzes(quizzes.filter(q => q._id !== quizId));
        toast.success('Quiz deleted successfully');
      } catch (error) {
        toast.error('Error deleting quiz');
      }
    }
  };

  return (
    <DashboardLayout title="Manage Quizzes">
      <div className="p-4 md:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-extrabold text-gray-900">Manage Quizzes</h1>
          <button
            onClick={() => openModal()}
            className="flex items-center bg-indigo-600 text-white px-5 py-2 rounded-lg shadow-md hover:bg-indigo-700 font-medium"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Create Quiz
          </button>
        </div>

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
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Questions</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Time (Min)</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {quizzes.map((quiz) => (
                                <tr key={quiz._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{quiz.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{quiz.course.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{quiz.questions.length}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{quiz.timeLimit}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <Link to={`/teacher/quizzes/${quiz._id}/submissions`} className="text-indigo-600 hover:text-indigo-900 mr-4">View Submissions</Link>
                                        <button onClick={() => openModal(quiz)} className="text-indigo-600 hover:text-indigo-900 mr-4 transition-colors duration-200 p-1 rounded-full hover:bg-indigo-50">
                                            <PencilIcon className="h-5 w-5" />
                                        </button>
                                        <button onClick={() => handleDeleteQuiz(quiz._id)} className="text-red-600 hover:text-red-900 transition-colors duration-200 p-1 rounded-full hover:bg-red-50">
                                            <TrashIcon className="h-5 w-5" />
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
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh]">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">{editingQuizId ? 'Edit Quiz' : 'Create New Quiz'}</h2>
            <form onSubmit={handleFormSubmit} className="overflow-y-auto max-h-[70vh] pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Course</label>
                  <select name="course" value={formData.course} onChange={handleInputChange} className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500 bg-white" required>
                    <option value="" disabled>Select a course</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>{course.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Time Limit (minutes)</label>
                  <input type="number" name="timeLimit" value={formData.timeLimit} onChange={handleInputChange} className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" required min="1" />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Due Date</label>
                  <input type="date" name="dueDate" value={formData.dueDate} onChange={handleInputChange} className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" required />
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">Title</label>
                <input type="text" name="title" value={formData.title} onChange={handleInputChange} className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" required />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows="2" className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" required />
              </div>

              <h3 className="text-xl font-bold text-gray-800 mb-4 mt-6 flex items-center">
                <QuestionMarkCircleIcon className="h-5 w-5 mr-2 text-indigo-500" />
                Questions ({formData.questions.length})
              </h3>

              {formData.questions.map((question, qIndex) => (
                <div key={qIndex} className="p-4 border border-gray-200 rounded-lg bg-gray-50 mb-4">
                    <div className="flex justify-between items-start mb-3">
                        <p className="font-semibold text-lg text-gray-800">Question {qIndex + 1}</p>
                        {formData.questions.length > 1 && (
                            <button type="button" onClick={() => removeQuestion(qIndex)} className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-100 transition-colors">
                                <TrashIcon className="h-5 w-5" />
                            </button>
                        )}
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-medium mb-1">Question Text</label>
                        <textarea name="questionText" value={question.questionText} onChange={(e) => handleQuestionChange(qIndex, e)} rows="2" className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" required />
                    </div>

                    <p className="font-semibold text-gray-700 mb-2">Options (Multiple Choice)</p>
                    <div className="grid grid-cols-2 gap-3">
                        {question.options.map((option, oIndex) => (
                            <div key={oIndex}>
                                <label className="block text-gray-700 text-xs font-medium mb-1">Option {String.fromCharCode(65 + oIndex)}</label>
                                <input type="text" value={option} onChange={(e) => handleOptionChange(qIndex, oIndex, e)} className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 text-sm focus:ring-indigo-500 focus:border-indigo-500" required />
                            </div>
                        ))}
                    </div>

                    <div className="mt-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Correct Answer (Select Option)</label>
                        <select
                            name="correctAnswer"
                            value={question.correctAnswer}
                            onChange={(e) => handleQuestionChange(qIndex, e)}
                            className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                            required
                        >
                            <option value="" disabled>Select correct option</option>
                            {question.options.map((option, oIndex) => (
                                <option key={oIndex} value={option}>{option}</option>
                            ))}
                        </select>
                    </div>
                </div>
              ))}

              <button type="button" onClick={addQuestion} className="flex items-center text-indigo-600 hover:text-indigo-800 font-semibold mt-4 mb-8">
                <PlusIcon className="h-5 w-5 mr-2" /> Add Another Question
              </button>

              <div className="flex items-center justify-end pt-4 border-t mt-6">
                <button type="button" onClick={closeModal} className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 mr-3">Cancel</button>
                <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700">Save Quiz</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ManageQuizzes;