import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { submitExamRecord } from '../api/api';
import toast from 'react-hot-toast';
import {
  Plus,
  X,
  Sparkles,
  AlertCircle,
  FileText,
  Home,
  Clock,
  BookOpen,
  Send,
  Inbox,
} from 'lucide-react';

const initialFormData = {
  examName: '',
  gender: 'Male',
  age: '16',
  parental_education: 'Bachelor',
  family_income: 'Medium',
  internet_access: 'Yes',
  study_environment: 'Quiet',
  study_hours_per_day: '4.5',
  attendance_rate: '88',
  sleep_hours: '7',
  social_media_hours: '2',
  assignment_completion_rate: '90',
  participation_score: '85',
  online_courses_completed: '2',
  tutoring: 'No',
  previous_gpa: '3.5',
};

const initialSubjects = [
  { name: 'Mathematics', score: '82' },
  { name: 'Physics', score: '64' },
];

export default function EntryForm() {
  const [formData, setFormData] = useState(initialFormData);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubjectChange = (index, field, value) => {
    const updated = [...subjects];
    updated[index][field] = value;
    setSubjects(updated);

    if (errors[`subject_${index}_${field}`] || errors.subjects) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`subject_${index}_${field}`];
        delete next.subjects;
        return next;
      });
    }
  };

  const handleAddSubject = () => {
    setSubjects([...subjects, { name: '', score: '' }]);
    if (errors.subjects) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.subjects;
        return next;
      });
    }
  };

  const handleRemoveSubject = (index) => {
    const updated = subjects.filter((_, i) => i !== index);
    setSubjects(updated);
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.examName.trim()) newErrors.examName = 'Exam Name is required';

    const age = Number(formData.age);
    if (isNaN(age) || age <= 0 || age > 100) newErrors.age = 'Age must be between 1 and 100';

    const studyHours = Number(formData.study_hours_per_day);
    if (isNaN(studyHours) || studyHours < 0 || studyHours > 24) {
      newErrors.study_hours_per_day = 'Must be between 0 and 24 hours';
    }

    const sleepHours = Number(formData.sleep_hours);
    if (isNaN(sleepHours) || sleepHours < 0 || sleepHours > 24) {
      newErrors.sleep_hours = 'Must be between 0 and 24 hours';
    }

    const socialHours = Number(formData.social_media_hours);
    if (isNaN(socialHours) || socialHours < 0 || socialHours > 24) {
      newErrors.social_media_hours = 'Must be between 0 and 24 hours';
    }

    const coursesComp = Number(formData.online_courses_completed);
    if (isNaN(coursesComp) || coursesComp < 0) {
      newErrors.online_courses_completed = 'Must be a positive integer';
    }

    const gpa = Number(formData.previous_gpa);
    if (isNaN(gpa) || gpa < 0 || gpa > 4.0) {
      newErrors.previous_gpa = 'GPA must be between 0.0 and 4.0';
    }

    const scoreFields = [
      { key: 'attendance_rate', label: 'Attendance rate' },
      { key: 'assignment_completion_rate', label: 'Assignment completion rate' },
      { key: 'participation_score', label: 'Participation score' },
    ];

    scoreFields.forEach(({ key, label }) => {
      const val = Number(formData[key]);
      if (isNaN(val) || val < 0 || val > 100) {
        newErrors[key] = `${label} must be between 0 and 100`;
      }
    });

    if (subjects.length === 0) {
      newErrors.subjects = 'Please add at least one subject score.';
    } else {
      subjects.forEach((subj, idx) => {
        if (!subj.name.trim()) {
          newErrors[`subject_${idx}_name`] = 'Subject name required';
        }
        const score = Number(subj.score);
        if (isNaN(score) || score < 0 || score > 100 || subj.score === '') {
          newErrors[`subject_${idx}_score`] = 'Score 0-100 required';
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) {
      toast.error('Please fix the validation errors before submitting.');
      return;
    }

    setSubmitting(true);

    const payload = {
      examName: formData.examName.trim(),
      gender: formData.gender,
      age: Number(formData.age),
      parental_education: formData.parental_education,
      family_income: formData.family_income,
      internet_access: formData.internet_access,
      study_environment: formData.study_environment,
      study_hours_per_day: Number(formData.study_hours_per_day),
      attendance_rate: Number(formData.attendance_rate),
      sleep_hours: Number(formData.sleep_hours),
      social_media_hours: Number(formData.social_media_hours),
      assignment_completion_rate: Number(formData.assignment_completion_rate),
      participation_score: Number(formData.participation_score),
      online_courses_completed: Number(formData.online_courses_completed),
      tutoring: formData.tutoring,
      previous_gpa: Number(formData.previous_gpa),
      subjects: subjects.map((s) => ({
        name: s.name.trim(),
        score: Number(s.score),
      })),
    };

    try {
      const result = await submitExamRecord(payload);
      setSubmitting(false);
      toast.success('Exam record saved');
      navigate('/result', { state: { record: result } });
    } catch (err) {
      console.error(err);
      setSubmitting(false);
      const errMsg = err.response?.data?.error || err.message || 'Failed to submit exam record.';
      setApiError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleFillSample = () => {
    setFormData({
      examName: 'Midterm Assessment ' + (Math.floor(Math.random() * 3) + 1),
      gender: 'Female',
      age: '17',
      parental_education: 'Bachelor',
      family_income: 'Medium',
      internet_access: 'Yes',
      study_environment: 'Quiet',
      study_hours_per_day: '5.5',
      attendance_rate: '94',
      sleep_hours: '8',
      social_media_hours: '1.5',
      assignment_completion_rate: '96',
      participation_score: '90',
      online_courses_completed: '3',
      tutoring: 'Yes',
      previous_gpa: '3.8',
    });
    setSubjects([
      { name: 'Mathematics', score: '88' },
      { name: 'Physics', score: '62' },
      { name: 'Chemistry', score: '79' },
      { name: 'Computer Science', score: '94' },
    ]);
    setErrors({});
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1>Student Performance Evaluator</h1>
          <p>Input academic factors & subject scores to derive ML predictions and personalized study strategy.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleFillSample}
          style={{ fontSize: '0.86rem', gap: '0.4rem' }}
        >
          <Sparkles size={16} style={{ color: 'var(--primary-color)' }} /> Auto-fill Sample Data
        </button>
      </div>

      {apiError && (
        <div style={{
          backgroundColor: 'var(--risk-high-bg)',
          border: '1px solid var(--risk-high-border)',
          color: 'var(--risk-high-text)',
          padding: '1rem',
          borderRadius: '10px',
          marginBottom: '1.5rem',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={20} />
          <div>
            <strong>Submission Error:</strong> {apiError}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card">
        <div className="form-grid">
          {/* Section 1: Exam Identity */}
          <div className="section-divider" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileText size={18} /> Exam Information & Demographics
          </div>

          <div className="form-group">
            <label>Exam Name <span className="required">*</span></label>
            <input
              type="text"
              name="examName"
              className={`form-control ${errors.examName ? 'error' : ''}`}
              placeholder="e.g. Midterm 2026"
              value={formData.examName}
              onChange={handleChange}
            />
            {errors.examName && <span className="error-message">{errors.examName}</span>}
          </div>

          <div className="form-group">
            <label>Gender <span className="required">*</span></label>
            <select
              name="gender"
              className="form-control"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <div className="form-group">
            <label>Age <span className="required">*</span></label>
            <input
              type="number"
              name="age"
              className={`form-control ${errors.age ? 'error' : ''}`}
              value={formData.age}
              onChange={handleChange}
            />
            {errors.age && <span className="error-message">{errors.age}</span>}
          </div>

          {/* Section 2: Environment */}
          <div className="section-divider" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Home size={18} /> Background & Environment
          </div>

          <div className="form-group">
            <label>Parental Education <span className="required">*</span></label>
            <select
              name="parental_education"
              className="form-control"
              value={formData.parental_education}
              onChange={handleChange}
            >
              <option value="High School">High School</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Master">Master</option>
              <option value="PhD">PhD</option>
            </select>
          </div>

          <div className="form-group">
            <label>Family Income <span className="required">*</span></label>
            <select
              name="family_income"
              className="form-control"
              value={formData.family_income}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="form-group">
            <label>Internet Access <span className="required">*</span></label>
            <select
              name="internet_access"
              className="form-control"
              value={formData.internet_access}
              onChange={handleChange}
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="form-group">
            <label>Study Environment <span className="required">*</span></label>
            <select
              name="study_environment"
              className="form-control"
              value={formData.study_environment}
              onChange={handleChange}
            >
              <option value="Quiet">Quiet</option>
              <option value="Moderate">Moderate</option>
              <option value="Noisy">Noisy</option>
            </select>
          </div>

          {/* Section 3: Study Habits */}
          <div className="section-divider" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clock size={18} /> Study Habits & Academic Engagement
          </div>

          <div className="form-group">
            <label>Study Hours / Day <span className="required">*</span></label>
            <input
              type="number"
              step="0.1"
              name="study_hours_per_day"
              className={`form-control ${errors.study_hours_per_day ? 'error' : ''}`}
              value={formData.study_hours_per_day}
              onChange={handleChange}
            />
            {errors.study_hours_per_day && <span className="error-message">{errors.study_hours_per_day}</span>}
          </div>

          <div className="form-group">
            <label>Sleep Hours / Night <span className="required">*</span></label>
            <input
              type="number"
              step="0.1"
              name="sleep_hours"
              className={`form-control ${errors.sleep_hours ? 'error' : ''}`}
              value={formData.sleep_hours}
              onChange={handleChange}
            />
            {errors.sleep_hours && <span className="error-message">{errors.sleep_hours}</span>}
          </div>

          <div className="form-group">
            <label>Social Media Hours / Day <span className="required">*</span></label>
            <input
              type="number"
              step="0.1"
              name="social_media_hours"
              className={`form-control ${errors.social_media_hours ? 'error' : ''}`}
              value={formData.social_media_hours}
              onChange={handleChange}
            />
            {errors.social_media_hours && <span className="error-message">{errors.social_media_hours}</span>}
          </div>

          <div className="form-group">
            <label>Attendance Rate (%) <span className="required">*</span></label>
            <input
              type="number"
              name="attendance_rate"
              className={`form-control ${errors.attendance_rate ? 'error' : ''}`}
              value={formData.attendance_rate}
              onChange={handleChange}
            />
            {errors.attendance_rate && <span className="error-message">{errors.attendance_rate}</span>}
          </div>

          <div className="form-group">
            <label>Assignment Completion (%) <span className="required">*</span></label>
            <input
              type="number"
              name="assignment_completion_rate"
              className={`form-control ${errors.assignment_completion_rate ? 'error' : ''}`}
              value={formData.assignment_completion_rate}
              onChange={handleChange}
            />
            {errors.assignment_completion_rate && <span className="error-message">{errors.assignment_completion_rate}</span>}
          </div>

          <div className="form-group">
            <label>Participation Score (0-100) <span className="required">*</span></label>
            <input
              type="number"
              name="participation_score"
              className={`form-control ${errors.participation_score ? 'error' : ''}`}
              value={formData.participation_score}
              onChange={handleChange}
            />
            {errors.participation_score && <span className="error-message">{errors.participation_score}</span>}
          </div>

          <div className="form-group">
            <label>Online Courses Completed <span className="required">*</span></label>
            <input
              type="number"
              name="online_courses_completed"
              className={`form-control ${errors.online_courses_completed ? 'error' : ''}`}
              value={formData.online_courses_completed}
              onChange={handleChange}
            />
            {errors.online_courses_completed && <span className="error-message">{errors.online_courses_completed}</span>}
          </div>

          <div className="form-group">
            <label>Receiving Tutoring <span className="required">*</span></label>
            <select
              name="tutoring"
              className="form-control"
              value={formData.tutoring}
              onChange={handleChange}
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="form-group">
            <label>Previous GPA (0.0 - 4.0) <span className="required">*</span></label>
            <input
              type="number"
              step="0.01"
              name="previous_gpa"
              className={`form-control ${errors.previous_gpa ? 'error' : ''}`}
              value={formData.previous_gpa}
              onChange={handleChange}
            />
            {errors.previous_gpa && <span className="error-message">{errors.previous_gpa}</span>}
          </div>

          {/* Section 4: Dynamic Subjects */}
          <div className="section-divider" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <BookOpen size={18} /> Dynamic Subject Scores (0 - 100)
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleAddSubject}
              style={{ fontSize: '0.82rem', padding: '0.35rem 0.75rem', gap: '0.3rem' }}
            >
              <Plus size={15} /> Add Subject
            </button>
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {subjects.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <Inbox size={36} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                <h4 style={{ color: 'var(--text-main)', fontSize: '1rem', marginBottom: '0.25rem' }}>No Subjects Added</h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Add at least one course or subject score to calculate student predictions.
                </p>
                <button type="button" className="btn btn-secondary" onClick={handleAddSubject} style={{ fontSize: '0.85rem' }}>
                  <Plus size={15} /> Add First Subject
                </button>
              </div>
            ) : (
              subjects.map((subj, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    backgroundColor: '#f8fafc',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ flex: 2 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      Subject Name #{idx + 1}
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors[`subject_${idx}_name`] ? 'error' : ''}`}
                      placeholder="e.g. Chemistry, Calculus, History"
                      value={subj.name}
                      onChange={(e) => handleSubjectChange(idx, 'name', e.target.value)}
                    />
                    {errors[`subject_${idx}_name`] && (
                      <span className="error-message">{errors[`subject_${idx}_name`]}</span>
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      Score (0-100)
                    </label>
                    <input
                      type="number"
                      className={`form-control ${errors[`subject_${idx}_score`] ? 'error' : ''}`}
                      placeholder="0-100"
                      value={subj.score}
                      onChange={(e) => handleSubjectChange(idx, 'score', e.target.value)}
                    />
                    {errors[`subject_${idx}_score`] && (
                      <span className="error-message">{errors[`subject_${idx}_score`]}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveSubject(idx)}
                    className="btn-icon-only"
                    style={{ marginTop: '1.25rem', padding: '0.6rem' }}
                    title="Remove Subject"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))
            )}
            {errors.subjects && <span className="error-message">{errors.subjects}</span>}
          </div>
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ gap: '0.5rem' }}>
            {submitting ? (
              'Calculating Prediction...'
            ) : (
              <>
                <Send size={18} /> Submit Record & View Prediction
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
