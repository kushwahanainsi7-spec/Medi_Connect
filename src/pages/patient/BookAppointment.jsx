import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const TIME_SLOTS = [
  '09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
  '12:00 PM','12:30 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM',
  '04:00 PM','04:30 PM','05:00 PM','05:30 PM',
];

export default function BookAppointment() {
  const { doctorId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState('idle'); // 'idle' | 'processing' | 'success'

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  useEffect(() => { fetchDoctor(); }, [doctorId]);
  useEffect(() => { if (selectedDate) fetchBookedSlots(); }, [selectedDate]);

  const fetchDoctor = async () => {
    try {
      const { data } = await api.get(`/doctors/${doctorId}`);
      setDoctor(data.doctor);
    } catch {
      setError('Doctor not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookedSlots = async () => {
    try {
      const { data } = await api.get(`/appointments/booked-slots?doctorId=${doctorId}&date=${selectedDate}`);
      setBookedSlots(data.slots || []);
    } catch { setBookedSlots([]); }
  };

  // Opens the payment modal
  const handleBook = () => {
    if (!selectedDate || !selectedSlot) { setError('Please select both a date and time slot.'); return; }
    setError('');
    setPaymentStep('idle');
    setShowPaymentModal(true);
  };

  // Confirms the simulated payment → creates appointment → goes to chatbot
  const handleConfirmPayment = async () => {
    setPaymentStep('processing');
    try {
      // Create mock order
      const { data: orderData } = await api.post('/payment/order', {
        amount: doctor.fees,
        doctorId,
        date: selectedDate,
        timeSlot: selectedSlot,
      });

      // Simulate 2-second payment processing animation
      await new Promise(r => setTimeout(r, 2000));

      // Verify & create appointment (backend skips signature in mock mode)
      const { data: verifyData } = await api.post('/payment/verify', {
        razorpay_order_id: orderData.orderId,
        razorpay_payment_id: `pay_mock_${Date.now()}`,
        razorpay_signature: 'mock_signature',
        mock: true,
        doctorId,
        patientId: user._id,
        date: selectedDate,
        timeSlot: selectedSlot,
      });

      setPaymentStep('success');
      // Brief success animation, then navigate
      await new Promise(r => setTimeout(r, 1400));
      navigate(`/patient/chat/${verifyData.appointmentId}`);
    } catch (err) {
      setShowPaymentModal(false);
      setPaymentStep('idle');
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    }
  };

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid rgba(0,212,170,0.2)', borderTopColor: '#00D4AA', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  const availableSlots = TIME_SLOTS.filter(s => !bookedSlots.includes(s));

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', padding: '40px 24px', maxWidth: '900px', margin: '0 auto' }}>
      <button onClick={() => navigate('/patient/find-doctors')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '14px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        ← Back to Find Doctors
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '24px', alignItems: 'start' }}>

        {/* Doctor Profile Card */}
        <div className="glass-card" style={{ padding: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              width: '80px', height: '80px', borderRadius: '20px', fontSize: '36px',
              background: 'linear-gradient(135deg, #00D4AA22, #00A88222)',
              border: '2px solid rgba(0,212,170,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>👨‍⚕️</div>
            <h2 style={{ fontWeight: '800', fontSize: '20px', marginBottom: '4px' }}>Dr. {doctor?.name}</h2>
            <div style={{ color: '#00D4AA', fontWeight: '700', fontSize: '14px', marginBottom: '16px' }}>{doctor?.specialization}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { icon: '🎓', label: 'Qualifications', value: doctor?.qualifications || 'MBBS, MD' },
              { icon: '💼', label: 'Experience', value: `${doctor?.experience} years` },
              { icon: '📍', label: 'Location', value: doctor?.city || 'N/A' },
              { icon: '🕐', label: 'Available Days', value: doctor?.availableDays?.join(', ') || 'Mon–Fri' },
            ].map(item => (
              <div key={item.label} style={{
                display: 'flex', gap: '12px', alignItems: 'flex-start',
                padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px',
              }}>
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>{item.label}</div>
                  <div style={{ fontSize: '13px', color: '#F0F4FF', fontWeight: '500' }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="divider" />

          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: 'rgba(0,212,170,0.08)', borderRadius: '12px', padding: '16px',
            border: '1px solid rgba(0,212,170,0.2)',
          }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Consultation Fee</div>
              <div style={{ fontSize: '24px', fontWeight: '900', color: '#00D4AA' }}>₹{doctor?.fees}</div>
            </div>
            <div style={{ fontSize: '28px' }}>💳</div>
          </div>
        </div>

        {/* Booking Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ padding: '32px' }}>
            <h3 style={{ fontWeight: '800', fontSize: '20px', marginBottom: '8px' }}>Select Date & Time</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
              Choose your preferred appointment date and available time slot
            </p>

            {error && (
              <div style={{ background: 'rgba(255,107,107,0.12)', border: '1px solid rgba(255,107,107,0.3)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', color: '#FF6B6B', fontSize: '13px' }}>
                ⚠️ {error}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">Appointment Date</label>
              <input
                type="date" min={minDate}
                value={selectedDate}
                onChange={e => { setSelectedDate(e.target.value); setSelectedSlot(''); }}
                className="form-input"
              />
            </div>

            {selectedDate && (
              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: '12px' }}>Available Time Slots</label>
                {availableSlots.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>No available slots for this date.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' }}>
                    {TIME_SLOTS.map(slot => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          disabled={isBooked}
                          onClick={() => setSelectedSlot(slot)}
                          style={{
                            padding: '10px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: '600',
                            cursor: isBooked ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                            background: isSelected ? 'rgba(0,212,170,0.2)' : isBooked ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.05)',
                            border: isSelected ? '1.5px solid #00D4AA' : isBooked ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(255,255,255,0.1)',
                            color: isSelected ? '#00D4AA' : isBooked ? 'var(--text-muted)' : 'var(--text-primary)',
                            textDecoration: isBooked ? 'line-through' : 'none',
                          }}
                        >{slot}</button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Booking Summary */}
          {selectedDate && selectedSlot && (
            <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(0,212,170,0.2)' }}>
              <h4 style={{ fontWeight: '700', marginBottom: '16px', color: '#00D4AA' }}>Booking Summary</h4>
              {[
                { label: 'Doctor', value: `Dr. ${doctor?.name}` },
                { label: 'Specialization', value: doctor?.specialization },
                { label: 'Date', value: new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) },
                { label: 'Time', value: selectedSlot },
                { label: 'Consultation Fee', value: `₹${doctor?.fees}` },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '14px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontWeight: '600' }}>{item.value}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', fontSize: '16px' }}>
                <span style={{ fontWeight: '700' }}>Total Payable</span>
                <span style={{ fontWeight: '900', color: '#00D4AA', fontSize: '20px' }}>₹{doctor?.fees}</span>
              </div>
            </div>
          )}

          <button
            className="btn-primary"
            onClick={handleBook}
            disabled={!selectedDate || !selectedSlot}
            style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px', borderRadius: '14px' }}
          >
            💳 Proceed to Payment
          </button>

          <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
            🔒 Secure payment · Your data is protected
          </p>
        </div>
      </div>

      {/* ─── Payment Modal ─── */}
      {showPaymentModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 2000,
          background: 'rgba(0,0,0,0.75)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(8px)',
          animation: 'fadeIn 0.2s ease',
        }}>
          <div style={{
            background: '#0D1526',
            border: '1px solid rgba(0,212,170,0.25)',
            borderRadius: '24px',
            padding: '40px',
            width: '100%', maxWidth: '420px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
            animation: 'slideUp 0.3s ease',
          }}>

            {paymentStep === 'idle' && (
              <>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                  <div style={{
                    width: '64px', height: '64px', borderRadius: '18px', fontSize: '28px',
                    background: 'linear-gradient(135deg,#00D4AA,#00A882)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 16px',
                    boxShadow: '0 0 30px rgba(0,212,170,0.4)',
                  }}>💳</div>
                  <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '6px' }}>Confirm Payment</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Review your booking details before confirming</p>
                </div>

                {/* Details */}
                <div style={{
                  background: 'rgba(0,212,170,0.06)', border: '1px solid rgba(0,212,170,0.15)',
                  borderRadius: '14px', padding: '18px', marginBottom: '24px',
                }}>
                  {[
                    { label: 'Doctor', value: `Dr. ${doctor?.name}` },
                    { label: 'Date', value: new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) },
                    { label: 'Time', value: selectedSlot },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                      <span style={{ fontWeight: '600' }}>{item.value}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', fontSize: '17px' }}>
                    <span style={{ fontWeight: '800' }}>Amount</span>
                    <span style={{ fontWeight: '900', color: '#00D4AA' }}>₹{doctor?.fees}</span>
                  </div>
                </div>

                {/* Mock payment method UI */}
                <div style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px', padding: '14px 16px', marginBottom: '24px',
                  display: 'flex', alignItems: 'center', gap: '12px',
                }}>
                  <div style={{
                    width: '40px', height: '28px', borderRadius: '6px',
                    background: 'linear-gradient(135deg,#1a1f71,#2563eb)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '10px', fontWeight: '900', color: '#fff', flexShrink: 0,
                  }}>VISA</div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600' }}>•••• •••• •••• 4242</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Expires 12/27</div>
                  </div>
                  <div style={{ marginLeft: 'auto', fontSize: '11px', color: '#00D4AA', fontWeight: '700', background: 'rgba(0,212,170,0.1)', padding: '4px 10px', borderRadius: '20px' }}>Selected</div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="btn-secondary"
                    style={{ flex: 1, justifyContent: 'center', padding: '13px' }}
                  >Cancel</button>
                  <button
                    onClick={handleConfirmPayment}
                    className="btn-primary"
                    style={{ flex: 2, justifyContent: 'center', padding: '13px', fontSize: '15px' }}
                  >
                    Pay ₹{doctor?.fees} →
                  </button>
                </div>
                <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', marginTop: '12px' }}>
                  🔒 Powered by Razorpay · SSL secured
                </p>
              </>
            )}

            {paymentStep === 'processing' && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{
                  width: '72px', height: '72px',
                  border: '4px solid rgba(0,212,170,0.2)',
                  borderTopColor: '#00D4AA',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                  margin: '0 auto 24px',
                }} />
                <h3 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '8px' }}>Processing Payment</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Please wait, do not close this window...</p>
                <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {['Verifying card details', 'Contacting bank', 'Confirming appointment'].map((step, i) => (
                    <div key={step} style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '10px 14px',
                      background: 'rgba(0,212,170,0.06)', borderRadius: '10px',
                      fontSize: '13px', color: 'var(--text-secondary)',
                      animation: `fadeIn 0.4s ${i * 0.5}s ease forwards`,
                      opacity: 0,
                    }}>
                      <div style={{
                        width: '16px', height: '16px',
                        border: '2px solid rgba(0,212,170,0.3)',
                        borderTopColor: '#00D4AA',
                        borderRadius: '50%',
                        animation: 'spin 0.6s linear infinite',
                        flexShrink: 0,
                      }} />
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {paymentStep === 'success' && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{
                  width: '80px', height: '80px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00D4AA, #00A882)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '36px', margin: '0 auto 24px',
                  boxShadow: '0 0 40px rgba(0,212,170,0.5)',
                  animation: 'popIn 0.4s cubic-bezier(0.34,1.56,0.64,1)',
                }}>✓</div>
                <h3 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '8px', color: '#00D4AA' }}>Payment Successful!</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
                  ₹{doctor?.fees} paid · Appointment confirmed
                </p>
                <div style={{
                  background: 'rgba(0,212,170,0.08)', border: '1px solid rgba(0,212,170,0.2)',
                  borderRadius: '10px', padding: '12px', fontSize: '13px', color: '#00D4AA',
                  fontWeight: '600',
                }}>
                  🤖 Redirecting to AI pre-consultation...
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes popIn { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}</style>
    </div>
  );
}
