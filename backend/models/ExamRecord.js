const mongoose = require('mongoose');

const ExamRecordSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  examName: { type: String, required: true },
  date: { type: Date, default: Date.now },

  gender: String,
  age: Number,
  parental_education: String,
  family_income: String,
  internet_access: String,
  study_environment: String,
  study_hours_per_day: Number,
  attendance_rate: Number,
  sleep_hours: Number,
  social_media_hours: Number,
  assignment_completion_rate: Number,
  participation_score: Number,
  online_courses_completed: Number,
  tutoring: String,
  previous_gpa: Number,

  subjects: [{ name: String, score: Number }],  // dynamic subjects

  predictedScore: Number,
  riskLevel: String,
  weakSubject: String,
  weakSubjectGap: Number,
  suggestions: [String],
  studyPlan: [String]
});

module.exports = mongoose.model('ExamRecord', ExamRecordSchema);