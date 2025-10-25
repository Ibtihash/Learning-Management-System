const express = require('express');
const {
    getOfferedCourses,
    respondToCourseOffer,
    markAttendance,
    getAttendanceSheet,
    getTeacherAssignments,
    getTeacherQuizzes,
    uploadAssignment,
    uploadQuiz,
    getSubmissions,
    getQuizSubmissions,
    gradeSubmission,
    updateQuiz,
    deleteQuiz
} = require('../controllers/teachers');

const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes below are protected and accessible only by teachers
router.use(protect);
router.use(authorize('teacher'));

router.get('/courses', getOfferedCourses);
router.put('/courses/:id', respondToCourseOffer);
router.post('/attendance', markAttendance);
router.get('/attendance/course/:id', getAttendanceSheet);
router.get('/assignments', getTeacherAssignments);
router.post('/assignments', uploadAssignment);
router.post('/quizzes', uploadQuiz);
router.get('/quizzes', getTeacherQuizzes);
router.put('/quizzes/:id', updateQuiz);
router.delete('/quizzes/:id', deleteQuiz);
router.get('/submissions/assignment/:id', getSubmissions);
router.get('/submissions/quiz/:id', getQuizSubmissions);
router.put('/submissions/:id', gradeSubmission);

module.exports = router;