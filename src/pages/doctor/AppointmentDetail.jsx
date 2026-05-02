import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';

export default function AppointmentDetail() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Editable prescription state
  const [prescription, setPrescription] = useState({
    diagnosis: '',
    medicines: [],
    notes: '',
  });

  useEffect(() => { fetchData(); }, [appointmentId]);

  const fetchData = async () => {
    try {
      const [apptRes, reportRes] = await Promise.all([
        api.get(`/appointments/${appointmentId}`),
        api.get(`/reports/${appointmentId}`),
      ]);
      setAppointment(apptRes.data.appointment);
      const r = reportRes.data.report;
      setReport(r);
      // Pre-fill prescription with AI suggestions
      setPrescription({
        diagnosis: r?.symptomsSummary || '',
        medicines: r?.suggestedMedicines || [],
        notes: '',
      });
    } catch (err) {
      setError('Could not load appointment data.');
    } finally {
      setLoading(false);
    }
  };

  const updateMedicine = (index, field, value) => {
    setPrescription(prev => {
      const meds = [...prev.medicines];
      meds[index] = { ...meds[index], [field]: value };
      return { ...prev, medicines: meds };
    });
  };

  const addMedicine = () => {
    setPrescription(prev => ({
      ...prev,
      medicines: [...prev.medicines, { name: '', dosage: '', duration: '', type: 'Tablet' }],
    }));
  };

  const removeMedicine = (index) => {
    setPrescription(prev => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index),
    }));
  };

  const handleApprove = async () => {
    if (!prescription.diagnosis.trim()) { setError('Please add a diagnosis summary.'); return; }
    if (prescription.medicines.length === 0) { setError('Please add at least one medicine.'); return; }
    setError('');
    setSaving(true);
    try {
      await api.put(`/prescriptions/${appointmentId}`, { ...prescription, appointmentId });
      setSuccess(true);
      setTimeout(() => navigate('/doctor/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save prescription.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid rgba(100,181,246,0.2)', borderTopColor: '#64B5F6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  const urgencyColors = { low: '#81C784', medium: '#FFC107', high: '#FF6B6B' };
  const urgency = report?.urgencyLevel || 'medium';

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', padding: '40px 24px', maxWidth: '1000px', margin: '0 auto' }}>
      <button onClick={() => navigate('/doctor/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '14px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        ← Back to Dashboard
      </button>

      {success && (
        <div style={{
          background: 'rgba(129,199,132,0.15)', border: '1px solid rgba(129,199,132,0.4)',
          borderRadius: '12px', padding: '16px 24px', marginBottom: '24px',
          color: '#81C784', fontWeight: '600', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '10px',
        }}>
          ✅ Prescription approved! Patient has been notified. Redirecting...
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(255,107,107,0.12)', border: '1px solid rgba(255,107,107,0.3)',
          borderRadius: '10px', padding: '12px 16px', marginBottom: '24px',
          color: '#FF6B6B', fontSize: '14px',
        }}>⚠️ {error}</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '24px', alignItems: 'start' }}>

        {/* Left: AI Report (Read-Only) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Patient Info */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64B5F6', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '14px' }}>Patient Information</div>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: 'rgba(100,181,246,0.1)', border: '1px solid rgba(100,181,246,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0,
              }}>👤</div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '16px' }}>{appointment?.patient?.name}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{appointment?.patient?.email}</div>
              </div>
            </div>
            {[
              { label: 'Date', value: appointment?.date ? new Date(appointment.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : '' },
              { label: 'Time', value: appointment?.timeSlot },
              { label: 'Payment ID', value: appointment?.paymentId?.slice(-12) || 'N/A' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                <span style={{ fontWeight: '600' }}>{item.value}</span>
              </div>
            ))}
          </div>

          {/* AI Report */}
          {report ? (
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#F39C12', textTransform: 'uppercase', letterSpacing: '0.1em' }}>🤖 AI-Generated Report</div>
                <div style={{
                  padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700',
                  background: `rgba(${urgency === 'high' ? '255,107,107' : urgency === 'medium' ? '255,193,7' : '129,199,132'}, 0.15)`,
                  color: urgencyColors[urgency],
                  border: `1px solid ${urgencyColors[urgency]}33`,
                  textTransform: 'uppercase',
                }}>
                  {urgency} urgency
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <ReportSection title="Symptoms Summary" value={report.symptomsSummary} />
                <ReportSection title="Duration & Severity" value={`${report.duration} · ${report.severity} severity`} />
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>Possible Conditions</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(report.possibleConditions || []).map((c, i) => (
                      <span key={i} style={{
                        padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                        background: 'rgba(155,89,182,0.15)', color: '#BE90D4',
                        border: '1px solid rgba(155,89,182,0.25)',
                      }}>{c}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{
                marginTop: '16px', padding: '10px 14px',
                background: 'rgba(243,156,18,0.08)', border: '1px solid rgba(243,156,18,0.2)',
                borderRadius: '10px', fontSize: '12px', color: '#F39C12',
              }}>
                💡 AI suggested {report.suggestedMedicines?.length || 0} medicines (pre-filled below). Review and edit as needed.
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
              <p style={{ fontSize: '14px' }}>Patient has not completed the AI chatbot session yet.</p>
            </div>
          )}
        </div>

        {/* Right: Editable Prescription */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ padding: '28px', border: '1px solid rgba(100,181,246,0.15)' }}>
            <h3 style={{ fontWeight: '800', fontSize: '18px', marginBottom: '4px' }}>✏️ Edit & Approve Prescription</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
              Review the AI suggestions and make any necessary changes before approving.
            </p>

            {/* Diagnosis */}
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">Diagnosis / Summary</label>
              <textarea
                value={prescription.diagnosis}
                onChange={e => setPrescription(p => ({ ...p, diagnosis: e.target.value }))}
                className="form-input" rows="3"
                style={{ resize: 'vertical' }}
                placeholder="Enter your clinical assessment..."
              />
            </div>

            {/* Medicines */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label className="form-label">Medicines ({prescription.medicines.length})</label>
                <button onClick={addMedicine} style={{
                  background: 'rgba(0,212,170,0.1)', border: '1px solid rgba(0,212,170,0.3)',
                  color: '#00D4AA', borderRadius: '8px', padding: '5px 12px', fontSize: '12px', fontWeight: '700',
                  cursor: 'pointer',
                }}>+ Add Medicine</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {prescription.medicines.map((med, i) => (
                  <div key={i} style={{
                    background: 'rgba(0,212,170,0.04)', border: '1px solid rgba(0,212,170,0.12)',
                    borderRadius: '12px', padding: '16px',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#00D4AA' }}>Medicine {i + 1}</span>
                      <button onClick={() => removeMedicine(i)} style={{
                        background: 'rgba(255,107,107,0.1)', border: 'none', color: '#FF6B6B',
                        borderRadius: '6px', padding: '3px 8px', fontSize: '11px', cursor: 'pointer', fontWeight: '700',
                      }}>✕ Remove</button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                      <div className="form-group">
                        <label className="form-label">Medicine Name</label>
                        <input type="text" value={med.name} onChange={e => updateMedicine(i, 'name', e.target.value)} className="form-input" placeholder="e.g. Paracetamol 500mg" style={{ padding: '10px 12px', fontSize: '13px' }} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Dosage</label>
                        <input type="text" value={med.dosage} onChange={e => updateMedicine(i, 'dosage', e.target.value)} className="form-input" placeholder="e.g. 1-0-1" style={{ padding: '10px 12px', fontSize: '13px' }} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Duration</label>
                        <input type="text" value={med.duration} onChange={e => updateMedicine(i, 'duration', e.target.value)} className="form-input" placeholder="e.g. 5 days" style={{ padding: '10px 12px', fontSize: '13px' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="form-group" style={{ marginBottom: '28px' }}>
              <label className="form-label">Additional Notes / Instructions</label>
              <textarea
                value={prescription.notes}
                onChange={e => setPrescription(p => ({ ...p, notes: e.target.value }))}
                className="form-input" rows="3" style={{ resize: 'vertical' }}
                placeholder="Rest for 3 days, drink plenty of fluids, follow up in a week..."
              />
            </div>

            <button
              className="btn-primary"
              onClick={handleApprove}
              disabled={saving || success}
              style={{
                width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px', borderRadius: '14px',
                background: 'linear-gradient(135deg, #64B5F6, #42A5F5)',
                boxShadow: '0 4px 20px rgba(100,181,246,0.35)',
              }}
            >
              {saving ? <><div className="spinner" /> Saving...</> : success ? '✅ Approved!' : '✅ Approve & Send Prescription'}
            </button>
            <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px' }}>
              Patient will be notified immediately after approval
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportSection({ title, value }) {
  return (
    <div>
      <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>{title}</div>
      <div style={{ fontSize: '13px', color: '#F0F4FF', lineHeight: '1.5' }}>{value || '—'}</div>
    </div>
  );
}
