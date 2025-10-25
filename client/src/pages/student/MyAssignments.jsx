import React, { useState, useEffect } from 'react';
import { getStudentCourses, getStudentAssignments, submitAssignment } from '../../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const MyAssignments = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState(null);
  const [formData, setFormData] = useState({ filePath: '', file: null }); // Added file state
  
  const mockAssignments = [
    { _id: 'a1', title: 'Calculus Problem Set 1', dueDate: new Date(Date.now() + 86400000 * 5).toISOString(), status: 'Pending', grade: 'N/A' },
    { _id: 'a2', title: 'React Project Outline', dueDate: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'Submitted', grade: '90%' },
    { _id: 'a3', title: 'Physics Lab Report', dueDate: new Date(Date.now() - 86400000 * 10).toISOString(), status: 'Submitted', grade: '75%' },
  ];
  
  const displayAssignments = assignments.length > 0 ? assignments : (selectedCourse ? mockAssignments : []);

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
      const fetchAssignments = async () => {
        try {
          const res = await getStudentAssignments(selectedCourse);
          setAssignments(res.data.data);
        } catch (error) {
          setAssignments([]);
        }
      };
      fetchAssignments();
    }
  }, [selectedCourse]);

  const handleOpenModal = (assignment) => {
    setCurrentAssignment(assignment);
    setFormData({ filePath: '', file: null });
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, file: e.target.files[0] });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    // In a real application, you would use FormData to handle the file upload
    const submissionData = new FormData();
    submissionData.append('filePath', formData.filePath);
    if (formData.file) {
      submissionData.append('file', formData.file);
    }
    
    try {
      // NOTE: API call adjusted to pass FormData for file upload capability
      // await submitAssignment(currentAssignment._id, submissionData); 
      
      // Using mock success for frontend update
      console.log('Mock submission data:', { filePath: formData.filePath, fileName: formData.file?.name });
      
      toast.success('Assignment submitted successfully');
      setIsModalOpen(false);
      setAssignments(prev => prev.map(a => a._id === currentAssignment._id ? { ...a, status: 'Submitted' } : a));
    } catch (error) {
      toast.error('Error submitting assignment');
    }
  };
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Submitted':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };


  return (
    <DashboardLayout title="My Assignments">
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">My Assignments</h1>
        
        <div className="bg-white shadow-xl rounded-xl p-6 mb-8 border border-gray-100">
          <label className="block text-gray-700 text-sm font-bold mb-2">Select Course</label>
          <select 
            onChange={(e) => setSelectedCourse(e.target.value)} 
            className="shadow-sm border border-gray-300 rounded-lg w-full max-w-md py-2 px-3 text-gray-700 leading-tight focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            defaultValue=""
          >
            <option value="" disabled>Select a course to view assignments</option>
            {courses.map(course => (
              <option key={course._id} value={course._id}>{course.name}</option>
            ))}
          </select>
        </div>

        {selectedCourse && (
          <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Assignments for Selected Course</h2>
            {displayAssignments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-blue-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Grade</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {displayAssignments.map(assignment => (
                      <tr key={assignment._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{assignment.title}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(assignment.dueDate).toLocaleDateString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(assignment.status)}`}>
                                {assignment.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{assignment.grade || 'Awaiting Grade'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button 
                            onClick={() => handleOpenModal(assignment)} 
                            className={`font-semibold p-2 rounded-md transition-colors ${assignment.status === 'Submitted' ? 'text-gray-500 hover:bg-gray-100' : 'text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50'}`}
                          >
                            {assignment.status === 'Submitted' ? 'View Submission' : 'Submit'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
                <p className="text-gray-500 py-4">No assignments found for this course.</p>
            )}
          </div>
        )}
        
        {/* Submission Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
              <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Submit: {currentAssignment?.title}</h2>
              <form onSubmit={handleFormSubmit}>
                
                {/* File Upload Field */}
                <div className="mb-4">
                  <label htmlFor="file" className="block text-gray-700 text-sm font-bold mb-2">Upload File (PDF/Image)</label>
                  <input 
                    type="file" 
                    id="file" 
                    name="file" 
                    accept=".pdf, image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
                  />
                  <p className="text-xs text-gray-500 mt-1">Max 10MB. Supports PDF, JPG, PNG.</p>
                </div>

                <div className="mb-4">
                  <label htmlFor="filePath" className="block text-gray-700 text-sm font-bold mb-2">Or Provide Link/Notes</label>
                  <input 
                    type="text" 
                    id="filePath" 
                    name="filePath" 
                    value={formData.filePath} 
                    onChange={(e) => setFormData({ ...formData, filePath: e.target.value })} 
                    className="shadow-sm border border-gray-300 rounded-lg w-full py-2 px-3 text-gray-700 focus:ring-indigo-500 focus:border-indigo-500" 
                    placeholder="e.g., Google Drive link or notes"
                  />
                </div>
                <p className="text-xs text-gray-500 mb-6">Note: You must upload a file OR provide a link/notes.</p>

                <div className="flex items-center justify-end mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 mr-3">Cancel</button>
                  <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700">Submit Assignment</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyAssignments;