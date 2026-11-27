import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { getExamRecordById } from '../api/api';
import { ResultSkeleton } from '../components/SkeletonLoader';
import { jsPDF } from 'jspdf';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Lightbulb,
  BookOpen,
  Target,
  FileDown,
  LayoutDashboard,
  PlusCircle,
  TrendingUp,
  Info,
} from 'lucide-react';

const BAR_COLORS = ['#4f46e5', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#6366f1'];

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  const [fetchedRecord, setFetchedRecord] = useState(null);
  const [loading, setLoading] = useState(!!id);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (id) {
      setLoading(true);
      setNotFound(false);

      getExamRecordById(id)
        .then((data) => {
          setFetchedRecord(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Failed to fetch exam record:', err);
          setNotFound(true);
          setLoading(false);
        });
    }
  }, [id]);

  const record = id ? fetchedRecord : location.state?.record;

  if (loading) {
    return <ResultSkeleton />;
  }

  if (id && notFound) {
    return (
      <div className="page-container">
        <div className="empty-state card" style={{ marginTop: '3rem', borderColor: '#fecaca' }}>
          <AlertTriangle size={48} style={{ color: 'var(--risk-high)', marginBottom: '1rem' }} />
          <h3>Exam Record Not Found</h3>
          <p>The requested exam report could not be located or may have been deleted.</p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/dashboard" className="btn btn-primary">
              <LayoutDashboard size={18} /> View Dashboard
            </Link>
            <Link to="/" className="btn btn-secondary">
              <PlusCircle size={18} /> New Exam Record
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="page-container">
        <div className="empty-state card" style={{ marginTop: '3rem' }}>
          <AlertCircle size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No Performance Data Selected</h3>
          <p>Please complete an evaluation form or select a record from the dashboard.</p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/" className="btn btn-primary">
              <PlusCircle size={18} /> Go to Entry Form
            </Link>
            <Link to="/dashboard" className="btn btn-secondary">
              <LayoutDashboard size={18} /> Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const {
    examName,
    predictedScore,
    riskLevel,
    weakSubject,
    weak_subject,
    weakSubjectGap,
    weak_subject_gap,
    weakSubjectSignificant,
    weak_subject_significant,
    suggestions = [],
    studyPlan,
    study_plan,
    subjects = [],
  } = record;

  const resolvedWeakSubject = weakSubject || weak_subject || 'N/A';
  const resolvedWeakGap = weakSubjectGap !== undefined ? weakSubjectGap : (weak_subject_gap || 0);
  const resolvedStudyPlan = studyPlan || study_plan || [];

  const isWeakSubjectSignificant =
    weak_subject_significant !== undefined
      ? weak_subject_significant
      : weakSubjectSignificant !== undefined
      ? weakSubjectSignificant
      : true;

  const subjectChartData = subjects.map((subj, idx) => ({
    subject: subj.name,
    score: subj.score,
    fill: BAR_COLORS[idx % BAR_COLORS.length],
  }));

  const renderRiskIcon = () => {
    if (riskLevel === 'Low') return <CheckCircle2 size={16} />;
    if (riskLevel === 'Medium') return <AlertCircle size={16} />;
    return <AlertTriangle size={16} />;
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header Banner
    doc.setFillColor(30, 27, 75);
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('STUDENT PERFORMANCE REPORT', 14, 24);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth - 14, 24, { align: 'right' });

    let y = 52;

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Evaluation Overview', 14, y);

    y += 8;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Exam Name: ${examName}`, 14, y);

    y += 14;

    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, y, pageWidth - 28, 28, 3, 3, 'FD');

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Predicted Final Score:', 22, y + 17);

    doc.setFontSize(16);
    doc.setTextColor(79, 70, 229);
    doc.text(`${typeof predictedScore === 'number' ? predictedScore.toFixed(1) : predictedScore} / 100`, 72, y + 18);

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Risk Level:', 130, y + 17);

    if (riskLevel === 'Low') doc.setTextColor(34, 197, 94);
    else if (riskLevel === 'Medium') doc.setTextColor(245, 158, 11);
    else doc.setTextColor(239, 68, 68);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`${riskLevel}`, 158, y + 18);

    y += 40;

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Subject Scores Breakdown', 14, y);

    y += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const subjStr = subjects.map((s) => `${s.name}: ${s.score}/100`).join('  |  ');
    doc.text(subjStr || 'No dynamic subjects provided', 14, y);

    y += 14;

    if (isWeakSubjectSignificant) {
      doc.setFillColor(255, 247, 237);
      doc.setDrawColor(249, 115, 22);
      doc.roundedRect(14, y, pageWidth - 28, 22, 3, 3, 'FD');

      doc.setTextColor(194, 65, 12);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Weakest Subject Analysis:', 22, y + 9);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(
        `${resolvedWeakSubject} is your weakest area — ${typeof resolvedWeakGap === 'number' ? resolvedWeakGap.toFixed(1) : resolvedWeakGap} points below student average.`,
        22,
        y + 16
      );
    } else {
      doc.setFillColor(239, 246, 255);
      doc.setDrawColor(147, 197, 253);
      doc.roundedRect(14, y, pageWidth - 28, 22, 3, 3, 'FD');

      doc.setTextColor(30, 64, 175);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Performance Balance:', 22, y + 9);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(
        `Consistent performance across subjects — ${resolvedWeakSubject} is slightly behind the others but still solid.`,
        22,
        y + 16
      );
    }

    y += 32;

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Targeted AI Suggestions', 14, y);

    y += 8;
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');

    if (suggestions && suggestions.length > 0) {
      suggestions.forEach((item, index) => {
        const splitText = doc.splitTextToSize(`${index + 1}. ${item}`, pageWidth - 32);
        doc.text(splitText, 16, y);
        y += splitText.length * 5 + 2;
      });
    }

    y += 6;

    if (resolvedStudyPlan && resolvedStudyPlan.length > 0) {
      if (y > 240) {
        doc.addPage();
        y = 20;
      }

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('Personalized Study Plan', 14, y);

      y += 8;
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'normal');

      resolvedStudyPlan.forEach((planItem, index) => {
        const splitText = doc.splitTextToSize(`[Step ${index + 1}] ${planItem}`, pageWidth - 32);
        doc.text(splitText, 16, y);
        y += splitText.length * 5 + 2;
      });
    }

    doc.save(`Performance_Report_${examName.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="page-container">
      {/* Result Hero Card */}
      <div className="result-hero-card">
        <div className="result-hero-info">
          <h2>Performance Evaluation Result</h2>
          <p>Assessment: <strong>{examName}</strong></p>
        </div>

        <div className="score-display-box">
          <div className="predicted-score-value">
            {typeof predictedScore === 'number' ? predictedScore.toFixed(1) : predictedScore}
          </div>
          <span style={{ fontSize: '0.85rem', color: '#a5b4fc' }}>Predicted Final Score (0-100)</span>
          <div style={{ marginTop: '0.4rem' }}>
            <span className={`badge-risk ${riskLevel}`}>
              {renderRiskIcon()}
              <span>Risk Level: {riskLevel}</span>
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.75rem', marginBottom: '1.75rem' }}>
        {/* Dynamic Subject Bar Chart */}
        <div className="card">
          <h3 className="card-title">
            <BarChart3 size={20} style={{ color: 'var(--primary-color)' }} />
            <span>Subject Scores Comparison</span>
          </h3>
          <div style={{ width: '100%', height: 270, marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '10px', color: '#fff', border: 'none' }}
                  formatter={(val) => [`${val} / 100`, 'Score']}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {subjectChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Suggestions & Callout Column */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {isWeakSubjectSignificant ? (
            <div className="callout-weak">
              <div className="callout-icon">
                <AlertTriangle size={26} style={{ color: '#c2410c' }} />
              </div>
              <div className="callout-content">
                <h4>Weakest Area: {resolvedWeakSubject}</h4>
                <p>
                  <strong>{resolvedWeakSubject}</strong> is your weakest area —{' '}
                  <strong>
                    {typeof resolvedWeakGap === 'number' ? resolvedWeakGap.toFixed(1) : resolvedWeakGap}
                  </strong>{' '}
                  points below your subject average.
                </p>
              </div>
            </div>
          ) : (
            <div
              className="callout-weak"
              style={{
                backgroundColor: '#eff6ff',
                borderLeftColor: '#4f46e5',
              }}
            >
              <div className="callout-icon">
                <TrendingUp size={26} style={{ color: '#4f46e5' }} />
              </div>
              <div className="callout-content">
                <h4 style={{ color: '#1e40af' }}>Balanced Subject Performance</h4>
                <p style={{ color: '#1e3a8a' }}>
                  Consistent performance across subjects — <strong>{resolvedWeakSubject}</strong> is slightly behind the others but still solid.
                </p>
              </div>
            </div>
          )}

          {/* AI Suggestions Card */}
          <div className="card" style={{ flex: 1, marginBottom: 0 }}>
            <h3 className="card-title">
              <Lightbulb size={20} style={{ color: '#f59e0b' }} />
              <span>Targeted AI Recommendations</span>
            </h3>
            <ul className="suggestions-list">
              {suggestions && suggestions.length > 0 ? (
                suggestions.map((suggestion, idx) => (
                  <li key={idx} className="suggestion-item">
                    <span className="bullet">{idx + 1}</span>
                    <span className="suggestion-text">{suggestion}</span>
                  </li>
                ))
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No suggestions available.</p>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Study Plan Section */}
      <div className="card" style={{ marginBottom: '1.75rem' }}>
        <h3 className="card-title">
          <BookOpen size={20} style={{ color: '#10b981' }} />
          <span>Your Personalized Study Plan</span>
        </h3>
        {resolvedStudyPlan && resolvedStudyPlan.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            {resolvedStudyPlan.map((planStep, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.85rem',
                  backgroundColor: '#f8fafc',
                  padding: '1rem 1.1rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div
                  style={{
                    backgroundColor: '#f0fdf4',
                    color: '#15803d',
                    padding: '0.4rem',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Target size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Step {idx + 1}
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--text-main)', marginTop: '0.2rem' }}>
                    {planStep}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Study plan recommendations will be automatically derived from your submitted performance metrics.
          </p>
        )}
      </div>

      {/* Action Row */}
      <div className="action-row">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          <LayoutDashboard size={18} /> View Dashboard
        </button>

        <button
          type="button"
          className="btn btn-success"
          onClick={handleDownloadPDF}
        >
          <FileDown size={18} /> Download PDF Report
        </button>

        <Link to="/" className="btn btn-secondary" style={{ marginLeft: 'auto' }}>
          <PlusCircle size={18} /> Submit Another Record
        </Link>
      </div>
    </div>
  );
}
