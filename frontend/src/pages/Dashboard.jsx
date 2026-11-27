import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStudentRecords, getStudentDelta, deleteExamRecord } from '../api/api';
import Modal from '../components/Modal';
import { DashboardSkeleton } from '../components/SkeletonLoader';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  LineChart as LineChartIcon,
  Calendar,
  History,
  PlusCircle,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Award,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  FileSpreadsheet,
  User,
  Inbox,
  FileQuestion,
  IdCard,
} from 'lucide-react';

export default function Dashboard() {
  const { student } = useAuth();
  const navigate = useNavigate();
  
  const [records, setRecords] = useState([]);
  const [delta, setDelta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [recordsData, deltaData] = await Promise.all([
        getStudentRecords(),
        getStudentDelta(),
      ]);
      setRecords(recordsData || []);
      setDelta(deltaData || null);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(
        err.response?.data?.error ||
          'Failed to load student records. Please ensure backend is active.'
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Open Delete Confirmation Modal
  const openDeleteModal = (e, record) => {
    e.stopPropagation(); // Stop row click navigation
    setRecordToDelete(record);
    setDeleteModalOpen(true);
  };

  // Confirm Delete Handler
  const handleConfirmDelete = async () => {
    if (!recordToDelete) return;
    setDeleting(true);

    try {
      await deleteExamRecord(recordToDelete._id);
      toast.success('Record deleted');
      
      // Refetch records and delta to update table, stat cards, and trend chart together
      await fetchDashboardData();

      setDeleting(false);
      setDeleteModalOpen(false);
      setRecordToDelete(null);
    } catch (err) {
      console.error('Delete failed:', err);
      setDeleting(false);
      const errMsg = err.response?.data?.error || err.message || 'Failed to delete record';
      toast.error(errMsg);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card" style={{ borderColor: 'var(--risk-high-border)', backgroundColor: 'var(--risk-high-bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--risk-high-text)' }}>
            <AlertTriangle size={24} />
            <h3 style={{ margin: 0 }}>Error Loading Dashboard</h3>
          </div>
          <p style={{ color: '#7f1d1d', marginTop: '0.5rem' }}>{error}</p>
          <div style={{ marginTop: '1.5rem' }}>
            <Link to="/entry" className="btn btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const latestRecord = records.length > 0 ? records[records.length - 1] : null;
  const latestScore = latestRecord?.predictedScore !== undefined 
    ? (typeof latestRecord.predictedScore === 'number' ? latestRecord.predictedScore.toFixed(1) : latestRecord.predictedScore)
    : 'N/A';
  const latestRisk = latestRecord?.riskLevel || 'N/A';

  const chartData = records.map((rec) => {
    const formattedDate = rec.date
      ? new Date(rec.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      : '';
    return {
      examName: rec.examName,
      dateLabel: formattedDate ? `${rec.examName} (${formattedDate})` : rec.examName,
      rawDate: formattedDate,
      predictedScore: typeof rec.predictedScore === 'number' ? Number(rec.predictedScore.toFixed(1)) : rec.predictedScore,
      attendanceRate: rec.attendance_rate,
    };
  });

  const hasEnoughForDelta = delta && typeof delta.scoreDelta === 'number';

  const renderRiskBadgeIcon = (level) => {
    if (level === 'Low') return <CheckCircle2 size={14} />;
    if (level === 'Medium') return <AlertCircle size={14} />;
    return <AlertTriangle size={14} />;
  };

  const handleRowClick = (recordId) => {
    if (recordId) {
      navigate(`/result/${recordId}`);
    }
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div 
          style={{ 
            backgroundColor: '#0f172a', 
            color: '#fff', 
            padding: '0.75rem 1rem', 
            borderRadius: '10px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            fontSize: '0.85rem'
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: '0.2rem', color: '#818cf8' }}>{data.examName}</div>
          {data.rawDate && <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>Date: {data.rawDate}</div>}
          <div style={{ marginTop: '0.4rem', fontWeight: 600 }}>
            Predicted Score: <span style={{ color: '#38bdf8' }}>{data.predictedScore} / 100</span>
          </div>
          {data.attendanceRate !== undefined && (
            <div style={{ marginTop: '0.2rem', color: '#4ade80' }}>
              Attendance Rate: {data.attendanceRate}%
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  const joinDateFormatted = student?.createdAt
    ? new Date(student.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : 'Recent';

  return (
    <div className="page-container">
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        title="Delete Exam Record"
        message={`Are you sure you want to delete "${recordToDelete?.examName || 'this exam record'}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalOpen(false)}
        loading={deleting}
      />

      {/* Top Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Student Trend Dashboard</h1>
          <p>Historical trajectory & academic analytics for <strong>{student?.name || 'Student'}</strong></p>
        </div>
        <Link to="/entry" className="btn btn-primary">
          <PlusCircle size={18} /> New Exam Record
        </Link>
      </div>

      {/* Student Profile Summary Card */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          color: '#ffffff',
          borderRadius: '16px',
          padding: '1.5rem 1.75rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem',
          marginBottom: '1.75rem',
          boxShadow: '0 10px 20px -5px rgba(49, 46, 129, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#818cf8',
              border: '2px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <User size={30} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0, color: '#fff' }}>
              {student?.name || 'Student Profile'}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.3rem', fontSize: '0.88rem', color: '#c7d2fe' }}>
              {student?.rollNo && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <IdCard size={14} /> Roll No: {student.rollNo}
                </span>
              )}
              <span>Joined: {joinDateFormatted}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#a5b4fc' }}>
              Total Assessments
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>
              {records.length} {records.length === 1 ? 'Record' : 'Records'}
            </div>
          </div>
        </div>
      </div>

      {/* Admin Stat-Card Row (4 Metrics) */}
      <div className="stat-grid">
        {/* Metric 1: Latest Score */}
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Latest Predicted Score</span>
            <div className="stat-value">{latestScore}</div>
            <span className="stat-sub">{records.length > 0 ? latestRecord?.examName : 'No records yet'}</span>
          </div>
          <div className="stat-icon-wrapper stat-icon-primary">
            <Award size={24} />
          </div>
        </div>

        {/* Metric 2: Current Risk Level */}
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Current Risk Level</span>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>
              {latestRisk !== 'N/A' ? (
                <span className={`badge-risk ${latestRisk}`}>
                  {renderRiskBadgeIcon(latestRisk)}
                  <span>{latestRisk}</span>
                </span>
              ) : (
                'N/A'
              )}
            </div>
            <span className="stat-sub">Based on latest assessment</span>
          </div>
          <div className={`stat-icon-wrapper ${latestRisk === 'Low' ? 'stat-icon-success' : latestRisk === 'Medium' ? 'stat-icon-warning' : 'stat-icon-danger'}`}>
            {latestRisk === 'Low' ? <ShieldCheck size={24} /> : latestRisk === 'Medium' ? <ShieldAlert size={24} /> : <ShieldX size={24} />}
          </div>
        </div>

        {/* Metric 3: Score Delta / Improvement Metric Card with Empty State */}
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Score Delta</span>
            <div className="stat-value" style={{ color: hasEnoughForDelta ? (delta.scoreDelta >= 0 ? 'var(--risk-low)' : 'var(--risk-high)') : 'var(--text-main)' }}>
              {hasEnoughForDelta ? (delta.scoreDelta >= 0 ? `+${delta.scoreDelta}` : delta.scoreDelta) : '—'}
            </div>
            <span className="stat-sub">{hasEnoughForDelta ? `${delta.riskChange}` : 'Needs 2+ exam records'}</span>
          </div>
          <div className={`stat-icon-wrapper ${hasEnoughForDelta && delta.scoreDelta >= 0 ? 'stat-icon-success' : 'stat-icon-warning'}`}>
            {hasEnoughForDelta && delta.scoreDelta >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
          </div>
        </div>

        {/* Metric 4: Total Exams Recorded */}
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Exams</span>
            <div className="stat-value">{records.length}</div>
            <span className="stat-sub">Recorded assessments</span>
          </div>
          <div className="stat-icon-wrapper stat-icon-primary">
            <FileSpreadsheet size={24} />
          </div>
        </div>
      </div>

      {/* Empty State Banner if < 2 records for Delta */}
      {!hasEnoughForDelta && records.length > 0 && (
        <div className="card" style={{ marginBottom: '1.75rem', padding: '1.25rem 1.5rem', backgroundColor: '#f8fafc' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ color: 'var(--primary-color)', flexShrink: 0 }}>
              <FileQuestion size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.98rem', fontWeight: 600 }}>
                Improvement Delta Pending
              </h4>
              <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {delta?.message || 'Add a second exam record to calculate performance improvement delta and risk level progression.'}
              </p>
            </div>
            <Link to="/entry" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
              <PlusCircle size={15} /> Add Second Exam
            </Link>
          </div>
        </div>
      )}

      {/* No Records State for Entire Dashboard */}
      {records.length === 0 ? (
        <div className="empty-state card">
          <Inbox size={56} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No Exam Records Yet</h3>
          <p style={{ maxWidth: '420px', margin: '0 auto 1.5rem auto' }}>
            You haven't submitted any exam records yet. Add your first exam score to start predicting performance and tracking improvement.
          </p>
          <Link to="/entry" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
            <PlusCircle size={18} /> Add Your First Exam
          </Link>
        </div>
      ) : (
        <>
          {/* Trend Charts Section */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.75rem', marginBottom: '1.75rem' }}>
            {/* Smooth Area Chart for Predicted Score */}
            <div className="card">
              <h3 className="card-title">
                <LineChartIcon size={20} style={{ color: 'var(--primary-color)' }} />
                <span>Predicted Performance Trajectory</span>
              </h3>
              <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 30, left: -10, bottom: 20 }}>
                    <defs>
                      <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="dateLabel" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="predictedScore"
                      stroke="#4f46e5"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#scoreGradient)"
                      dot={{ r: 5, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 7 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Attendance Rate Trend Chart */}
            <div className="card">
              <h3 className="card-title">
                <Calendar size={20} style={{ color: '#10b981' }} />
                <span>Attendance Rate Trend (%)</span>
              </h3>
              <div style={{ width: '100%', height: 250, marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 30, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="dateLabel" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="attendanceRate"
                      name="Attendance Rate (%)"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      strokeDasharray="4 4"
                      dot={{ r: 5, fill: '#10b981' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Past Exam Table with Delete Action */}
          <div className="card">
            <h3 className="card-title">
              <History size={20} style={{ color: 'var(--text-main)' }} />
              <span>Past Exam Records</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                (Click row to view report • Click trash to delete)
              </span>
            </h3>

            <div className="data-table-wrapper" style={{ marginTop: '1rem' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Exam Name</th>
                    <th>Predicted Score</th>
                    <th>Risk Level</th>
                    <th>Weakest Subject</th>
                    <th>Attendance</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec, idx) => (
                    <tr
                      key={rec._id || idx}
                      className="clickable-row"
                      onClick={() => handleRowClick(rec._id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        {rec.date
                          ? new Date(rec.date).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'N/A'}
                      </td>
                      <td><strong>{rec.examName}</strong></td>
                      <td>
                        <strong style={{ color: 'var(--primary-color)' }}>
                          {typeof rec.predictedScore === 'number'
                            ? rec.predictedScore.toFixed(1)
                            : rec.predictedScore}
                        </strong>
                      </td>
                      <td>
                        <span className={`badge-risk ${rec.riskLevel}`}>
                          {renderRiskBadgeIcon(rec.riskLevel)}
                          <span>{rec.riskLevel}</span>
                        </span>
                      </td>
                      <td>{rec.weakSubject || rec.weak_subject || 'None'}</td>
                      <td>{rec.attendance_rate}%</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn-icon-only"
                          onClick={(e) => openDeleteModal(e, rec)}
                          title="Delete Exam Record"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
