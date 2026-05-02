import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function PatientPrescription() {
  const { appointmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prescription, setPrescription] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, [appointmentId]);

  const fetchData = async () => {
    try {
      const [apptRes, presRes] = await Promise.all([
        api.get(`/appointments/${appointmentId}`),
        api.get(`/prescriptions/${appointmentId}`),
      ]);
      setAppointment(apptRes.data.appointment);
      setPrescription(presRes.data.prescription);
    } catch (err) {
      setError(err.response?.data?.message || 'Prescription not found or not yet available.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid rgba(0,212,170,0.2)', borderTopColor: '#00D4AA', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  if (error) return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <div className="glass-card" style={{ padding: '48px', textAlign: 'center', maxWidth: '480px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>💊</div>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>Prescription Not Ready</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>{error}</p>
        <button className="btn-secondary" onClick={() => navigate('/patient/dashboard')}>← Back to Dashboard</button>
      </div>
    </div>
  );

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', padding: '40px 24px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
        <button onClick={() => navigate('/patient/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          ← Dashboard
        </button>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={handlePrint} style={{ padding: '10px 20px', fontSize: '13px' }}>
            🖨️ Print
          </button>
        </div>
      </div>

      {/* Prescription Card */}
      <div className="glass-card" style={{ padding: '48px' }} id="prescription-card">

        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          marginBottom: '32px', paddingBottom: '24px',
          borderBottom: '2px solid rgba(0,212,170,0.2)',
          flexWrap: 'wrap', gap: '16px',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px', fontSize: '22px',
                background: 'linear-gradient(135deg, #00D4AA, #00A882)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 20px rgba(0,212,170,0.3)',
              }}>⚕️</div>
              <div>
                <div style={{ fontWeight: '900', fontSize: '20px' }}>MediConnect</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Digital Prescription</div>
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Prescription ID</div>
            <div style={{ fontWeight: '700', fontSize: '14px', fontFamily: 'monospace', color: '#00D4AA' }}>#{prescription?._id?.slice(-8).toUpperCase()}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {prescription?.approvedAt ? new Date(prescription.approvedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
            </div>
          </div>
        </div>

        {/* Doctor & Patient Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
          <div style={{ background: 'rgba(100,181,246,0.06)', border: '1px solid rgba(100,181,246,0.15)', borderRadius: '14px', padding: '20px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64B5F6', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>Prescribing Doctor</div>
            <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>Dr. {appointment?.doctor?.name}</div>
            <div style={{ color: '#00D4AA', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>{appointment?.doctor?.specialization}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{appointment?.doctor?.qualifications}</div>
          </div>
          <div style={{ background: 'rgba(0,212,170,0.06)', border: '1px solid rgba(0,212,170,0.15)', borderRadius: '14px', padding: '20px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#00D4AA', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>Patient Details</div>
            <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '4px' }}>{user?.name}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '4px' }}>
              {user?.age ? `Age: ${user.age}` : ''} {user?.gender ? `· ${user.gender}` : ''}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{user?.email}</div>
          </div>
        </div>

        {/* Diagnosis Summary */}
        {prescription?.diagnosis && (
          <div style={{ marginBottom: '28px' }}>
            <h3 style={{ fontWeight: '700', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              📋 Diagnosis / Summary
            </h3>
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px', fontSize: '14px', lineHeight: '1.7', color: '#F0F4FF' }}>
              {prescription.diagnosis}
            </div>
          </div>
        )}

        {/* Medicines */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontWeight: '700', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            💊 Prescribed Medicines
          </h3>
          {prescription?.medicines?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {prescription.medicines.map((med, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '24px 1fr 1fr 1fr',
                  gap: '12px', alignItems: 'center',
                  background: 'rgba(0,212,170,0.04)', border: '1px solid rgba(0,212,170,0.12)',
                  borderRadius: '12px', padding: '14px 18px',
                }}>
                  <span style={{ fontWeight: '900', color: '#00D4AA', fontSize: '14px' }}>{i + 1}</span>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '14px' }}>{med.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{med.type || 'Tablet'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '2px' }}>Dosage</div>
                    <div style={{ fontWeight: '600', fontSize: '13px' }}>{med.dosage}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '2px' }}>Duration</div>
                    <div style={{ fontWeight: '600', fontSize: '13px' }}>{med.duration || 'As directed'}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>No medicines prescribed.</p>
          )}
        </div>

        {/* Notes */}
        {prescription?.notes && (
          <div style={{ marginBottom: '28px' }}>
            <h3 style={{ fontWeight: '700', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              📝 Doctor's Notes
            </h3>
            <div style={{ background: 'rgba(255,193,7,0.06)', border: '1px solid rgba(255,193,7,0.15)', borderRadius: '12px', padding: '16px', fontSize: '14px', lineHeight: '1.7', color: '#F0F4FF' }}>
              {prescription.notes}
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{
          marginTop: '32px', paddingTop: '24px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px',
        }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            ⚠️ This prescription is valid for the specified duration. Follow your doctor's instructions.
          </div>
          <div style={{
            fontSize: '12px', color: '#00D4AA', fontWeight: '700',
            padding: '6px 14px', background: 'rgba(0,212,170,0.1)',
            border: '1px solid rgba(0,212,170,0.2)', borderRadius: '8px',
          }}>
            ✅ Doctor Approved
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          nav, button { display: none !important; }
          body { background: white !important; color: black !important; }
          #prescription-card { border: 1px solid #ddd; box-shadow: none !important; }
        }
      `}</style>
    </div>
  );
}
