import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  BarChart3,
  AlertTriangle,
  TrendingUp,
  FileDown,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export default function LandingPage() {
  const { token, loading } = useAuth();

  if (loading) return null;

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="page-container" style={{ marginTop: '2.5rem' }}>
      {/* Hero Section */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #1e1b4b, #312e81, #0f172a)',
          color: '#fff',
          padding: '3.5rem 2.5rem',
          textAlign: 'center',
          borderRadius: '20px',
          boxShadow: '0 20px 30px -10px rgba(79, 70, 229, 0.3)',
          marginBottom: '3rem',
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #4f46e5, #818cf8)',
            color: '#fff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.5rem',
            boxShadow: '0 8px 20px rgba(99, 102, 241, 0.3)',
          }}
        >
          <GraduationCap size={36} />
        </div>

        <h1
          style={{
            fontSize: '2.6rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            marginBottom: '1rem',
            lineHeight: 1.25,
            color: '#ffffff',
          }}
        >
          Know Your Academic Risk <br />
          <span
            style={{
              background: 'linear-gradient(135deg, #818cf8, #38bdf8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Before It's Too Late
          </span>
        </h1>

        <p
          style={{
            fontSize: '1.1rem',
            color: '#c7d2fe',
            maxWidth: '640px',
            margin: '0 auto 2.25rem auto',
            lineHeight: 1.6,
          }}
        >
          An AI-powered academic performance evaluator that predicts exam outcomes, pinpoints weak subjects early, and builds targeted study plans.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/register"
            className="btn btn-primary"
            style={{
              padding: '0.85rem 1.85rem',
              fontSize: '1rem',
              borderRadius: '12px',
              boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)',
            }}
          >
            Get Started Free <ArrowRight size={18} />
          </Link>
          <Link
            to="/login"
            className="btn btn-secondary"
            style={{
              padding: '0.85rem 1.85rem',
              fontSize: '1rem',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: '#fff',
              borderColor: 'rgba(255, 255, 255, 0.2)',
            }}
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Feature Highlight Cards Grid */}
      <div style={{ marginBottom: '3rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)' }}>
            Why Students & Educators Choose Us
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.35rem' }}>
            Comprehensive tools engineered for continuous student success and early intervention
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {/* Feature 1 */}
          <div className="card card-hoverable" style={{ marginBottom: 0 }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <BarChart3 size={24} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              AI Performance Prediction
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Machine learning algorithms analyze study habits, attendance, and subject grades to forecast exam scores accurately.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="card card-hoverable" style={{ marginBottom: 0 }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: '#fff7ed',
                color: '#c2410c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <AlertTriangle size={24} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              Early Risk Detection
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Identify academic risk levels (Low, Medium, High) early enough to make meaningful interventions before final testing.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="card card-hoverable" style={{ marginBottom: 0 }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: '#f0fdf4',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <TrendingUp size={24} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              Track Progress Over Time
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Visualize improvement deltas across multiple exams with interactive trend charts and score progression metrics.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="card card-hoverable" style={{ marginBottom: 0 }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <FileDown size={24} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-main)' }}>
              Downloadable PDF Reports
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Export complete student performance reports, score breakdowns, and personalized study action plans as PDF files.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
