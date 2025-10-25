
const express = require('express');
const {
    getCourses,
    getCourse,
    createCourse,
    updateCourse,
    deleteCourse
} = require('../controllers/courses');

const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes
router.route('/').get(getCourses);
router.route('/:id').get(getCourse);

// Protected admin routes
router.route('/').post(protect, authorize('admin'), createCourse);
router.route('/:id')
    .put(protect, authorize('admin'), updateCourse)
    .delete(protect, authorize('admin'), deleteCourse);

module.exports = router;
