const express = require('express');
const router = express.Router();
const axios = require('axios');
const ExamRecord = require('../models/ExamRecord');
const authMiddleware = require('../middleware/auth');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

router.use(authMiddleware);

// POST /api/exam-records
router.post('/', async (req, res) => {
  try {
    const { examName, ...studentData } = req.body;

    const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict`, studentData);
    const prediction = mlResponse.data;

    const record = new ExamRecord({
      studentId: req.studentId,
      examName,
      date: new Date(),
      ...studentData,
      predictedScore: prediction.predicted_final_score,
      riskLevel: prediction.risk_level,
      weakSubject: prediction.weak_subject,
      weakSubjectGap: prediction.weak_subject_gap,
      suggestions: prediction.suggestions,
      studyPlan: prediction.study_plan
    });

    await record.save();
    res.status(201).json(record);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Failed to create exam record' });
  }
});

// GET /api/exam-records — all records for the logged-in student
router.get('/', async (req, res) => {
  try {
    const records = await ExamRecord.find({ studentId: req.studentId }).sort({ date: 1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch records' });
  }
});

// GET /api/exam-records/delta — improvement delta badge
router.get('/delta', async (req, res) => {
  try {
    const records = await ExamRecord.find({ studentId: req.studentId }).sort({ date: -1 }).limit(2);
    if (records.length < 2) {
      return res.json({ message: 'Not enough records yet for a comparison' });
    }
    const [latest, previous] = records;
    res.json({
      scoreDelta: +(latest.predictedScore - previous.predictedScore).toFixed(1),
      attendanceDelta: +(latest.attendance_rate - previous.attendance_rate).toFixed(1),
      riskChange: `${previous.riskLevel} → ${latest.riskLevel}`
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute delta' });
  }
});
// GET /api/exam-records/:id — a single record, for reopening from the dashboard
router.get('/:id', async (req, res) => {
  try {
    const record = await ExamRecord.findOne({ _id: req.params.id, studentId: req.studentId });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch record' });
  }
});

// DELETE /api/exam-records/:id
router.delete('/:id', async (req, res) => {
  try {
    const record = await ExamRecord.findOneAndDelete({ _id: req.params.id, studentId: req.studentId });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete record' });
  }
});


module.exports = router;