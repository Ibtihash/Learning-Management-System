
const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  assignment: {
    type: mongoose.Schema.ObjectId,
    ref: 'Assignment',
  },
  quiz: {
    type: mongoose.Schema.ObjectId,
    ref: 'Quiz',
  },
  student: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  course: {
    type: mongoose.Schema.ObjectId,
    ref: 'Course',
    required: true,
  },
  // For assignment submissions
  filePath: {
    type: String,
  },
  // For quiz submissions
  answers: [{
    questionIndex: Number,
    selectedOption: String,
  }],
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  grade: {
    type: Number,
  },
  feedback: {
    type: String,
  },
});

SubmissionSchema.virtual('isLate').get(function() {
  if (this.assignment && this.assignment.dueDate) {
    return this.submittedAt > this.assignment.dueDate;
  }
  if (this.quiz && this.quiz.dueDate) {
    return this.submittedAt > this.quiz.dueDate;
  }
  return false;
});

SubmissionSchema.set('toJSON', { virtuals: true });
SubmissionSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Submission', SubmissionSchema);
