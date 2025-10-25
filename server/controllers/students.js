const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');

// @desc    Enroll in a course
// @route   POST /api/student/courses/enroll/:id
// @access  Private/Student
exports.enrollCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ success: false, message: `Course not found` });
        }

        // Check if student is already enrolled
        if (course.students.includes(req.user.id)) {
            return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
        }

        course.students.push(req.user.id);
        await course.save();

        res.status(200).json({ success: true, data: course });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Get enrolled courses
// @route   GET /api/student/courses
// @access  Private/Student
exports.getEnrolledCourses = async (req, res, next) => {
    try {
        const courses = await Course.find({ students: req.user.id }).populate('teacher', 'name');
        res.status(200).json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    View assignments for a course
// @route   GET /api/student/assignments/course/:id
// @access  Private/Student
exports.getAssignments = async (req, res, next) => {
    try {
        const assignments = await Assignment.find({ course: req.params.id });
        res.status(200).json({ success: true, data: assignments });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    View quizzes for a course
// @route   GET /api/student/quizzes/course/:id
// @access  Private/Student
exports.getQuizzes = async (req, res, next) => {
    try {
        const quizzes = await Quiz.find({ course: req.params.id }).lean();
        const submissions = await Submission.find({ student: req.user.id, course: req.params.id });

        const quizzesWithStatus = quizzes.map(quiz => {
            const submission = submissions.find(s => s.quiz.toString() === quiz._id.toString());
            if (submission) {
                return { ...quiz, status: 'Completed', grade: submission.grade };
            } else {
                return { ...quiz, status: 'Pending' };
            }
        });

        res.status(200).json({ success: true, data: quizzesWithStatus });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Submit an assignment
// @route   POST /api/student/submissions/assignment/:id
// @access  Private/Student
exports.submitAssignment = async (req, res, next) => {
    try {
        // In a real application, you would handle file uploads here.
        // For simplicity, we'll just store a placeholder file path.
        const { filePath } = req.body;
        const assignment = await Assignment.findById(req.params.id);

        const submission = await Submission.create({
            assignment: req.params.id,
            student: req.user.id,
            course: assignment.course,
            filePath
        });

        res.status(201).json({ success: true, data: submission });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Attempt a quiz
// @route   POST /api/student/submissions/quiz/:id
// @access  Private/Student
exports.submitQuiz = async (req, res, next) => {
    try {
        const { answers } = req.body;
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ success: false, message: 'Quiz not found' });
        }

        let score = 0;
        quiz.questions.forEach((question, index) => {
            const studentAnswer = answers.find(a => a.questionIndex === index);
            if (studentAnswer && studentAnswer.selectedOption === question.correctAnswer) {
                score++;
            }
        });

        const grade = (score / quiz.questions.length) * 100;

        const submission = await Submission.create({
            quiz: req.params.id,
            student: req.user.id,
            course: quiz.course,
            answers,
            grade
        });

        // Create or update the grade in the grades collection
        await Grade.findOneAndUpdate(
            { student: submission.student, item: submission.quiz, course: submission.course },
            { grade, onModel: 'Quiz' },
            { upsert: true, new: true }
        );

        res.status(201).json({ success: true, data: submission });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    View grades and attendance
// @route   GET /api/student/performance
// @access  Private/Student
exports.getPerformance = async (req, res, next) => {
    try {
        const grades = await Grade.find({ student: req.user.id }).populate('course', 'name').populate('item', 'title');
        const attendance = await Attendance.find({ student: req.user.id }).populate('course', 'name');

        res.status(200).json({ success: true, data: { grades, attendance } });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};