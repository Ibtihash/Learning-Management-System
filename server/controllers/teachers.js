const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');

// @desc    Get courses offered to the teacher
// @route   GET /api/teacher/courses
// @access  Private/Teacher
exports.getOfferedCourses = async (req, res, next) => {
    try {
        const courses = await Course.find({ teacher: req.user.id });
        res.status(200).json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Accept or reject a course
// @route   PUT /api/teacher/courses/:id
// @access  Private/Teacher
exports.respondToCourseOffer = async (req, res, next) => {
    try {
        const { status } = req.body; // status should be 'Accepted' or 'Rejected'
        const course = await Course.findOne({ _id: req.params.id, teacher: req.user.id });

        if (!course) {
            return res.status(404).json({ success: false, message: `Course not found or you are not assigned to this course` });
        }

        course.status = status;
        await course.save();

        res.status(200).json({ success: true, data: course });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Mark student attendance
// @route   POST /api/teacher/attendance
// @access  Private/Teacher
exports.markAttendance = async (req, res, next) => {
    try {
        const { courseId, attendances } = req.body;

        // Check if the teacher is the instructor of the course
        const isCourseTeacher = await Course.findOne({ _id: courseId, teacher: req.user.id });
        if (!isCourseTeacher) {
            return res.status(403).json({ success: false, message: 'You are not authorized to mark attendance for this course' });
        }

        const attendanceData = attendances.map(att => ({
            course: courseId,
            student: att.studentId,
            date: att.date,
            status: att.status,
            recordedBy: req.user.id
        }));

        await Attendance.insertMany(attendanceData);

        res.status(201).json({ success: true, message: 'Attendance marked successfully' });
    } catch (error) {
        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Attendance for this student on this date has already been recorded' });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Get attendance sheet for a course
// @route   GET /api/teachers/attendance/course/:id
// @access  Private/Teacher
exports.getAttendanceSheet = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id).populate('students', 'name');
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }

        if (course.teacher.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'You are not authorized to view the attendance for this course' });
        }

        const attendanceRecords = await Attendance.find({ course: req.params.id });

        const dates = [...new Set(attendanceRecords.map(record => new Date(record.date).toISOString().slice(0, 10)))].sort();

        const students = course.students.map(student => {
            const studentAttendance = {};
            dates.forEach(date => {
                const record = attendanceRecords.find(r => r.student.toString() === student._id.toString() && new Date(r.date).toISOString().slice(0, 10) === date);
                studentAttendance[date] = record ? record.status : 'N/A';
            });
            return {
                id: student._id,
                name: student.name,
                attendance: studentAttendance
            };
        });

        res.status(200).json({
            success: true,
            data: {
                students,
                dates
            }
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Get all assignments for a teacher
// @route   GET /api/teacher/assignments
// @access  Private/Teacher
exports.getTeacherAssignments = async (req, res, next) => {
    try {
        // Find courses taught by the teacher
        const courses = await Course.find({ teacher: req.user.id });
        const courseIds = courses.map(course => course._id);

        // Find assignments for those courses
        const assignments = await Assignment.find({ course: { $in: courseIds } }).populate('course', 'name');

        res.status(200).json({ success: true, count: assignments.length, data: assignments });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Get all quizzes for a teacher
// @route   GET /api/teacher/quizzes
// @access  Private/Teacher
exports.getTeacherQuizzes = async (req, res, next) => {
    try {
        // Find courses taught by the teacher
        const courses = await Course.find({ teacher: req.user.id });
        const courseIds = courses.map(course => course._id);

        // Find quizzes for those courses
        const quizzes = await Quiz.find({ course: { $in: courseIds } }).populate('course', 'name');

        res.status(200).json({ success: true, count: quizzes.length, data: quizzes });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.uploadAssignment = async (req, res, next) => {
    try {
        const { course, title, description, dueDate } = req.body;

        // Check if the course exists and if the teacher is the instructor of the course
        const courseExists = await Course.findOne({ _id: course, teacher: req.user.id });
        if (!courseExists) {
            return res.status(404).json({ success: false, message: `Course not found or you are not the teacher of this course` });
        }

        const assignment = await Assignment.create({
            course,
            title,
            description,
            dueDate
        });

        res.status(201).json({ success: true, data: assignment });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Upload a quiz
// @route   POST /api/teacher/quizzes
// @access  Private/Teacher
exports.uploadQuiz = async (req, res, next) => {
    try {
        const { course, title, description, questions, timeLimit, dueDate } = req.body;

        // Check if the course exists and if the teacher is the instructor of the course
        const courseExists = await Course.findOne({ _id: course, teacher: req.user.id });
        if (!courseExists) {
            return res.status(404).json({ success: false, message: `Course not found or you are not the teacher of this course` });
        }

        const quiz = await Quiz.create({
            course,
            title,
            description,
            questions,
            timeLimit,
            dueDate
        });

        res.status(201).json({ success: true, data: quiz });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Get student submissions for an assignment
// @route   GET /api/teacher/submissions/assignment/:id
// @access  Private/Teacher
exports.getSubmissions = async (req, res, next) => {
    try {
        const submissions = await Submission.find({ assignment: req.params.id }).populate('student', 'name').populate('assignment', 'dueDate');
        res.status(200).json({ success: true, data: submissions });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Get student submissions for a quiz
// @route   GET /api/teacher/submissions/quiz/:id
// @access  Private/Teacher
exports.getQuizSubmissions = async (req, res, next) => {
    try {
        const submissions = await Submission.find({ quiz: req.params.id }).populate('student', 'name').populate('quiz', 'dueDate');
        res.status(200).json({ success: true, data: submissions });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Grade a submission
// @route   PUT /api/teacher/submissions/:id
// @access  Private/Teacher
exports.gradeSubmission = async (req, res, next) => {
    try {
        const { grade, feedback } = req.body;
        const submission = await Submission.findByIdAndUpdate(req.params.id, { grade, feedback }, { new: true });

        if (!submission) {
            return res.status(404).json({ success: false, message: `Submission not found` });
        }

        // Create or update the grade in the grades collection
        await Grade.findOneAndUpdate(
            { student: submission.student, item: submission.assignment, course: submission.course },
            { grade, onModel: 'Assignment' },
            { upsert: true, new: true }
        );

        res.status(200).json({ success: true, data: submission });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Update a quiz
// @route   PUT /api/teacher/quizzes/:id
// @access  Private/Teacher
exports.updateQuiz = async (req, res, next) => {
    try {
        const { course, title, description, questions, timeLimit, dueDate } = req.body;

        let quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ success: false, message: 'Quiz not found' });
        }

        // Check if the teacher is the instructor of the course
        const courseExists = await Course.findOne({ _id: quiz.course, teacher: req.user.id });
        if (!courseExists) {
            return res.status(403).json({ success: false, message: `You are not the teacher of this course` });
        }

        quiz = await Quiz.findByIdAndUpdate(req.params.id, {
            course,
            title,
            description,
            questions,
            timeLimit,
            dueDate
        }, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: quiz });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete a quiz
// @route   DELETE /api/teacher/quizzes/:id
// @access  Private/Teacher
exports.deleteQuiz = async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ success: false, message: 'Quiz not found' });
        }

        // Check if the teacher is the instructor of the course
        const courseExists = await Course.findOne({ _id: quiz.course, teacher: req.user.id });
        if (!courseExists) {
            return res.status(403).json({ success: false, message: `You are not the teacher of this course` });
        }

        await quiz.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};