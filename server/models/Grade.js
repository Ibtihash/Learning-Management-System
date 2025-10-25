
const mongoose = require('mongoose');

const GradeSchema = new mongoose.Schema({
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
  submission: {
    type: mongoose.Schema.ObjectId,
    ref: 'Submission',
    required: true,
  },
  // The specific assignment or quiz this grade is for
  item: {
      type: mongoose.Schema.ObjectId,
      required: true,
      // Use refPath to dynamically reference either Assignment or Quiz
      refPath: 'itemType'
  },
  itemType: {
      type: String,
      required: true,
      enum: ['Assignment', 'Quiz']
  },
  score: {
    type: Number,
    required: true,
  },
  comments: {
    type: String,
  },
  gradedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User', // Teacher who graded it
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Grade', GradeSchema);
