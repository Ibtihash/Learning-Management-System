import axios from 'axios';
var API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
var api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});
var token = localStorage.getItem('token');
if (token) {
    api.defaults.headers.common['Authorization'] = "Bearer ".concat(token);
}
api.interceptors.response.use(function(res) {
    return res;
}, function(error) {
    // global error handling can be extended here
    return Promise.reject(error);
});
export var getStudentCourses = function() {
    return api.get('/students/courses');
};
export var getTeacherAssignments = function() {
    return api.get('/teachers/assignments');
};
export var getTeacherQuizzes = function() {
    return api.get('/teachers/quizzes');
};
export var getTeacherCourses = function() {
    return api.get('/teachers/courses');
};
export var getCourses = function() {
    return api.get('/courses');
};

export var getCourse = function(id) {
    return api.get(`/courses/${id}`);
};
export var getUsers = function() {
    return api.get('/users');
};
export var createUser = function(userData) {
    return api.post('/users', userData);
};
export var updateUser = function(id, userData) {
    return api.put(`/users/${id}`, userData);
};
export var deleteUser = function(id) {
    return api.delete(`/users/${id}`);
};
export var createCourse = function(courseData) {
    return api.post('/courses', courseData);
};
export var updateCourse = function(id, courseData) {
    return api.put(`/courses/${id}`, courseData);
};
export var deleteCourse = function(id) {
    return api.delete(`/courses/${id}`);
};
export var respondToCourseOffer = function(id, status) {
    return api.put(`/teachers/courses/${id}`, { status });
};
export var markAttendance = function(attendanceData) {
    return api.post('/teachers/attendance', attendanceData);
};
export var getAttendanceSheet = function(courseId) {
    return api.get(`/teachers/attendance/course/${courseId}`);
};
export var uploadAssignment = function(assignmentData) {
    return api.post('/teachers/assignments', assignmentData);
};
export var uploadQuiz = function(quizData) {
    return api.post('/teachers/quizzes', quizData);
};

export var updateQuiz = function(id, quizData) {
    return api.put(`/teachers/quizzes/${id}`, quizData);
};

export var deleteQuiz = function(id) {
    return api.delete(`/teachers/quizzes/${id}`);
};
export var getSubmissions = function(assignmentId) {
    return api.get(`/teachers/submissions/assignment/${assignmentId}`);
};
export var gradeSubmission = function(submissionId, gradeData) {
    return api.put(`/teachers/submissions/${submissionId}`, gradeData);
};

export var getQuizSubmissions = function(quizId) {
    return api.get(`/teachers/submissions/quiz/${quizId}`);
};

export var gradeQuizSubmission = function(submissionId, gradeData) {
    return api.put(`/teachers/submissions/${submissionId}`, gradeData);
};
export var enrollCourse = function(courseId) {
    return api.post(`/students/courses/enroll/${courseId}`);
};
export var getStudentAssignments = function(courseId) {
    return api.get(`/students/assignments/course/${courseId}`);
};
export var getStudentQuizzes = function(courseId) {
    return api.get(`/students/quizzes/course/${courseId}`);
};
export var submitAssignment = function(assignmentId, submissionData) {
    return api.post(`/students/submissions/assignment/${assignmentId}`, submissionData);
};
export var submitQuiz = function(quizId, submissionData) {
    return api.post(`/students/submissions/quiz/${quizId}`, submissionData);
};
export var getStudentPerformance = function() {
    return api.get('/students/performance');
};
export default api;