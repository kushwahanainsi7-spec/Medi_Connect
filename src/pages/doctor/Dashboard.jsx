import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const STATUS_CONFIG = {
  confirmed: { label: 'Confirmed', color: '#00D4AA', bg: 'rgba(0,212,170,0.12)', icon: '✅' },
  chatbot_pending: { label: 'Chatbot In Progress', color: '#64B5F6', bg: 'rgba(100,181,246,0.12)', icon: '🤖' },
  report_submitted: { label: 'Report Ready', color: '#F39C12', bg: 'rgba(243,156,18,0.12)', icon: '📋' },
  prescription_ready: { label: 'Prescription Sent', color: '#81C784', bg: 'rgba(129,199,132,0.12)', icon: '💊' },
  completed: { label: 'Completed', color: '#8892AA', bg: 'rgba(136,146,170,0.12)', icon: '🏁' },
};

export default function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today');

  useEffect(() => { fetchAppointments(); }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get(`/appointments/doctor/${user._id}`);
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toDateString();
  const todayAppts = appointments.filter(a => new Date(a.date).toDateString() === today);
  const pendingReview = appointments.filter(a => a.status === 'report_submitted');
  const upcoming = appointments.filter(a => new Date(a.date) > new Date() && a.status !== 'completed');
  const past = appointments.filter(a => a.status === 'completed');

  const tabData = { today: todayAppts, pending: pendingReview, upcoming, past };
  const displayed = tabData[activeTab] || [];

  const tabs = [
    { key: 'today', label: `Today (${todayAppts.length})` },
    { key: 'pending', label: `Pending Review (${pendingReview.length})`, alert: pendingReview.length > 0 },
    { key: 'upcoming', label: `Upcoming (${upcoming.length})` },
    { key: 'past', label: `Past (${past.length})` },
  ];

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', padding: '40px 24px', maxWidth: '1100px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: '40px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '4px' }}>Doctor Dashboard</p>
        <h1 style={{ fontSize: '32px', fontWeight: '800' }}>
          Dr. {user?.name?.split(' ').slice(1).join(' ') || user?.name} 👨‍⚕️
        </h1>
        <p style={{ color: '#64B5F6', fontWeight: '600', fontSize: '14px', marginTop: '4px' }}>{user?.specialization}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '40px' }}>
        {[
          { label: "Today's Patients", value: todayAppts.length, icon: '👥', color: '#00D4AA' },
          { label: 'Pending Review', value: pendingReview.length, icon: '📋', color: '#F39C12' },
          { label: 'Total Appointments', value: appointments.length, icon: '📅', color: '#64B5F6' },
          { label: 'Prescriptions Sent', value: appointments.filter(a => ['prescription_ready','completed'].includes(a.status)).length, icon: '💊', color: '#81C784' },
        ].map(stat => (
          <div key={stat.label} className="glass-card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{
              width: '48px', height: '48px', fontSize: '22px', flexShrink: 0,
              background: `rgba(${hexToRgb(stat.color)}, 0.12)`,
              borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: '26px', fontWeight: '800', color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '10px 20px', borderRadius: '10px', fontSize: '14px', fontWeight: '600',
              cursor: 'pointer', transition: 'all 0.2s', border: 'none',
              background: activeTab === tab.key ? 'rgba(100,181,246,0.15)' : 'rgba(255,255,255,0.04)',
              color: activeTab === tab.key ? '#64B5F6' : 'var(--text-secondary)',
              outline: activeTab === tab.key ? '1px solid rgba(100,181,246,0.3)' : tab.alert ? '1px solid rgba(243,156,18,0.4)' : '1px solid transparent',
              position: 'relative',
            }}
          >
            {tab.label}
            {tab.alert && (
              <span style={{
                position: 'absolute', top: '-4px', right: '-4px',
                width: '8px', height: '8px', borderRadius: '50%',
                background: '#F39C12', border: '2px solid var(--bg-primary)',
              }} />
            )}
          </button>
        ))}
      </div>

      {/* Appointments */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid rgba(100,181,246,0.2)', borderTopColor: '#64B5F6', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
          Loading appointments...
        </div>
      ) : displayed.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📅</div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>No appointments here</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {activeTab === 'pending' ? 'No reports waiting for review.' : 'No appointments in this category.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {displayed.map(appt => {
            const cfg = STATUS_CONFIG[appt.status] || STATUS_CONFIG.confirmed;
            return (
              <div
                key={appt._id}
                className="glass-card"
                onClick={() => navigate(`/doctor/appointment/${appt._id}`)}
                style={{
                  padding: '20px 24px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  flexWrap: 'wrap', gap: '16px', cursor: 'pointer',
                  borderLeft: appt.status === 'report_submitted' ? '3px solid #F39C12' : '3px solid transparent',
                }}
              >
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '14px', fontSize: '22px',
                    background: 'rgba(100,181,246,0.1)', border: '1px solid rgba(100,181,246,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>👤</div>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>
                      {appt.patient?.name}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '6px' }}>
                      {new Date(appt.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · {appt.timeSlot}
                    </div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: '5px',
                      padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}33`,
                    }}>{cfg.icon} {cfg.label}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {appt.status === 'report_submitted' && (
                    <div style={{
                      fontSize: '12px', fontWeight: '700', color: '#F39C12',
                      background: 'rgba(243,156,18,0.12)', padding: '6px 12px', borderRadius: '8px',
                      border: '1px solid rgba(243,156,18,0.3)',
                    }}>
                      ⚡ Action Required
                    </div>
                  )}
                  <span style={{ color: 'var(--text-secondary)', fontSize: '20px' }}>→</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
