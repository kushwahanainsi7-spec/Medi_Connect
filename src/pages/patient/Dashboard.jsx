import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const STATUS_CONFIG = {
  pending: { label: 'Pending Payment', color: '#FFC107', bg: 'rgba(255,193,7,0.12)', icon: '⏳' },
  confirmed: { label: 'Confirmed', color: '#00D4AA', bg: 'rgba(0,212,170,0.12)', icon: '✅' },
  chatbot_pending: { label: 'Chatbot Pending', color: '#64B5F6', bg: 'rgba(100,181,246,0.12)', icon: '🤖' },
  report_submitted: { label: 'Report Submitted', color: '#9B59B6', bg: 'rgba(155,89,182,0.12)', icon: '📋' },
  prescription_ready: { label: 'Prescription Ready', color: '#81C784', bg: 'rgba(129,199,132,0.12)', icon: '💊' },
  completed: { label: 'Completed', color: '#8892AA', bg: 'rgba(136,146,170,0.12)', icon: '🏁' },
};

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get(`/appointments/patient/${user._id}`);
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const upcoming = appointments.filter(a => new Date(a.date) >= now || ['confirmed','chatbot_pending','report_submitted','prescription_ready'].includes(a.status));
  const past = appointments.filter(a => a.status === 'completed');

  const displayed = activeTab === 'upcoming' ? upcoming : past;

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', padding: '40px 24px', maxWidth: '1100px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '4px' }}>Good {getGreeting()},</p>
          <h1 style={{ fontSize: '32px', fontWeight: '800' }}>
            {user?.name?.split(' ')[0]} 👋
          </h1>
        </div>
        <button className="btn-primary" onClick={() => navigate('/patient/find-doctors')} style={{ padding: '12px 24px' }}>
          🔍 Find Doctors
        </button>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '40px' }}>
        {[
          { label: 'Total Appointments', value: appointments.length, icon: '📅', color: '#00D4AA' },
          { label: 'Upcoming', value: upcoming.length, icon: '⏰', color: '#64B5F6' },
          { label: 'Completed', value: past.length, icon: '✅', color: '#81C784' },
          { label: 'Prescriptions', value: appointments.filter(a => a.status === 'prescription_ready' || a.status === 'completed').length, icon: '💊', color: '#9B59B6' },
        ].map(stat => (
          <div key={stat.label} className="glass-card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{
              width: '48px', height: '48px', fontSize: '22px',
              background: `rgba(${hexToRgb(stat.color)}, 0.12)`,
              borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: '26px', fontWeight: '800', color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {['upcoming', 'past'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px', borderRadius: '10px', fontSize: '14px', fontWeight: '600',
              cursor: 'pointer', transition: 'all 0.2s', border: 'none',
              background: activeTab === tab ? 'rgba(0,212,170,0.15)' : 'rgba(255,255,255,0.04)',
              color: activeTab === tab ? '#00D4AA' : 'var(--text-secondary)',
              outline: activeTab === tab ? '1px solid rgba(0,212,170,0.3)' : '1px solid transparent',
            }}
          >{tab === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}</button>
        ))}
      </div>

      {/* Appointments List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid rgba(0,212,170,0.2)', borderTopColor: '#00D4AA', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
          Loading appointments...
        </div>
      ) : displayed.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📅</div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>No {activeTab} appointments</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
            {activeTab === 'upcoming' ? 'Book your first appointment with a specialist' : 'Your completed appointments will appear here'}
          </p>
          {activeTab === 'upcoming' && (
            <button className="btn-primary" onClick={() => navigate('/patient/find-doctors')}>Find Doctors</button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {displayed.map(appt => {
            const cfg = STATUS_CONFIG[appt.status] || STATUS_CONFIG.confirmed;
            return (
              <div key={appt._id} className="glass-card" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '14px', fontSize: '24px',
                    background: 'rgba(0,212,170,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid rgba(0,212,170,0.2)', flexShrink: 0,
                  }}>{cfg.icon}</div>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>
                      Dr. {appt.doctor?.name || 'Doctor'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '6px' }}>
                      {appt.doctor?.specialization} · {formatDate(appt.date)} · {appt.timeSlot}
                    </div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: '5px',
                      padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}33`,
                    }}>{cfg.label}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {appt.status === 'confirmed' && (
                    <button className="btn-primary" style={{ padding: '10px 20px', fontSize: '13px' }}
                      onClick={() => navigate(`/patient/chat/${appt._id}`)}>
                      🤖 Start Chatbot
                    </button>
                  )}
                  {appt.status === 'chatbot_pending' && (
                    <button className="btn-primary" style={{ padding: '10px 20px', fontSize: '13px' }}
                      onClick={() => navigate(`/patient/chat/${appt._id}`)}>
                      🤖 Continue Chat
                    </button>
                  )}
                  {(appt.status === 'prescription_ready' || appt.status === 'completed') && (
                    <button className="btn-primary" style={{ padding: '10px 20px', fontSize: '13px' }}
                      onClick={() => navigate(`/patient/prescription/${appt._id}`)}>
                      💊 View Prescription
                    </button>
                  )}
                  {appt.status === 'report_submitted' && (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      ⏳ Awaiting doctor review
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
