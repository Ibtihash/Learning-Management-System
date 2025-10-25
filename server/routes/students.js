
const express = require('express');
const {
    enrollCourse,
    getEnrolledCourses,
    getAssignments,
    getQuizzes,
    submitAssignment,
    submitQuiz,
    getPerformance
} = require('../controllers/students');

const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes below are protected and accessible only by students
router.use(protect);
router.use(authorize('student'));

router.post('/courses/enroll/:id', enrollCourse);
router.get('/courses', getEnrolledCourses);
router.get('/assignments/course/:id', getAssignments);
router.get('/quizzes/course/:id', getQuizzes);
router.post('/submissions/assignment/:id', submitAssignment);
router.post('/submissions/quiz/:id', submitQuiz);
router.get('/performance', getPerformance);

module.exports = router;
