import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

const features = [
  { icon: '🗺️', title: 'Find Doctors', desc: 'Search specialists on an interactive map filtered by location and availability' },
  { icon: '📅', title: 'Easy Booking', desc: 'Book appointments with one click and pay securely via Razorpay' },
  { icon: '🤖', title: 'AI Pre-Consultation', desc: 'Gemini-powered chatbot collects your symptoms before the appointment' },
  { icon: '💊', title: 'Digital Prescriptions', desc: 'Receive doctor-approved prescriptions directly in your dashboard' },
  { icon: '🔒', title: 'Secure & Private', desc: 'JWT authentication and role-based access protect your medical data' },
  { icon: '📧', title: 'Smart Notifications', desc: 'Email and in-app alerts keep you updated every step of the way' },
];

const specializations = [
  { icon: '❤️', name: 'Cardiologist', color: '#FF6B6B' },
  { icon: '🧠', name: 'Neurologist', color: '#9B59B6' },
  { icon: '🦴', name: 'Orthopedist', color: '#3498DB' },
  { icon: '👁️', name: 'Ophthalmologist', color: '#1ABC9C' },
  { icon: '🌿', name: 'Dermatologist', color: '#27AE60' },
  { icon: '🧒', name: 'Pediatrician', color: '#F39C12' },
  { icon: '🫁', name: 'Pulmonologist', color: '#16A085' },
  { icon: '🏥', name: 'General Physician', color: '#00D4AA' },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate(user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="page-enter" style={{ minHeight: '100vh', overflowX: 'hidden' }}>

      {/* ─── HERO ─── */}
      <section style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center',
        padding: '60px 24px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{
          position: 'absolute', top: '-100px', left: '-100px',
          width: '500px', height: '500px',
          background: 'radial-gradient(circle, rgba(0,212,170,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-100px', right: '-100px',
          width: '400px', height: '400px',
          background: 'radial-gradient(circle, rgba(255,107,107,0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: '760px', position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(0,212,170,0.1)',
            border: '1px solid rgba(0,212,170,0.25)',
            borderRadius: '50px',
            padding: '6px 18px',
            marginBottom: '32px',
            fontSize: '13px', fontWeight: '600', color: '#00D4AA',
          }}>
            <span>✨</span> AI-Powered Healthcare Platform
          </div>

          <h1 style={{ fontSize: 'clamp(40px, 7vw, 72px)', fontWeight: '900', lineHeight: '1.1', marginBottom: '24px' }}>
            Healthcare That{' '}
            <span className="gradient-text">Thinks</span>{' '}
            With You
          </h1>

          <p style={{
            fontSize: 'clamp(16px, 2vw, 20px)', color: 'var(--text-secondary)',
            lineHeight: '1.7', marginBottom: '48px', maxWidth: '580px', margin: '0 auto 48px',
          }}>
            Book doctors, complete an AI pre-consultation, make secure payments, and receive digital prescriptions — all in one elegant platform.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn-primary"
              onClick={() => navigate('/patient/register')}
              style={{ padding: '16px 36px', fontSize: '16px', borderRadius: '14px' }}
            >
              🏥 Get Started as Patient
            </button>
            <button
              className="btn-secondary"
              onClick={() => navigate('/doctor/register')}
              style={{ padding: '16px 36px', fontSize: '16px', borderRadius: '14px' }}
            >
              👨‍⚕️ Join as Doctor
            </button>
          </div>

          {/* Stats Row */}
          <div style={{
            display: 'flex', gap: '40px', justifyContent: 'center',
            marginTop: '64px', flexWrap: 'wrap',
          }}>
            {[['500+', 'Doctors'], ['10k+', 'Patients'], ['98%', 'Satisfaction'], ['24/7', 'AI Support']].map(([val, lbl]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: '800', color: '#00D4AA' }}>{val}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SPECIALIZATIONS ─── */}
      <section style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '36px', fontWeight: '800', marginBottom: '12px' }}>
          Search by <span className="gradient-text">Specialization</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '48px', fontSize: '16px' }}>
          Find the right specialist for your needs instantly
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '16px' }}>
          {specializations.map(s => (
            <div
              key={s.name}
              onClick={() => navigate('/patient/login')}
              className="glass-card"
              style={{
                padding: '24px 16px', textAlign: 'center', cursor: 'pointer',
                transition: 'all 0.3s',
              }}
            >
              <div style={{ fontSize: '32px', marginBottom: '10px' }}>{s.icon}</div>
              <div style={{ fontSize: '12px', fontWeight: '700', color: s.color }}>{s.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '36px', fontWeight: '800', marginBottom: '12px' }}>
          Everything You <span className="gradient-text">Need</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '48px', fontSize: '16px' }}>
          A complete healthcare ecosystem built for the modern world
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
          {features.map((f, i) => (
            <div key={i} className="glass-card" style={{ padding: '32px' }}>
              <div style={{
                width: '52px', height: '52px', fontSize: '26px',
                background: 'rgba(0,212,170,0.1)', border: '1px solid rgba(0,212,170,0.2)',
                borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '18px',
              }}>{f.icon}</div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section style={{
        padding: '80px 24px',
        background: 'rgba(0,212,170,0.03)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '36px', fontWeight: '800', marginBottom: '12px' }}>
            How It <span className="gradient-text">Works</span>
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '60px', fontSize: '16px' }}>
            From sign-up to prescription in 4 simple steps
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '32px' }}>
            {[
              { step: '01', title: 'Register & Search', desc: 'Sign up and find the right doctor on the interactive map' },
              { step: '02', title: 'Book & Pay', desc: 'Choose your time slot and pay securely online' },
              { step: '03', title: 'AI Consultation', desc: 'Chat with our AI to describe your symptoms before meeting the doctor' },
              { step: '04', title: 'Get Prescription', desc: 'Doctor reviews the AI report and sends you the final prescription' },
            ].map((item) => (
              <div key={item.step} style={{ textAlign: 'center' }}>
                <div style={{
                  width: '64px', height: '64px',
                  background: 'linear-gradient(135deg, #00D4AA, #00A882)',
                  borderRadius: '50%', margin: '0 auto 20px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px', fontWeight: '900', color: '#fff',
                  boxShadow: '0 0 30px rgba(0,212,170,0.4)',
                }}>{item.step}</div>
                <h3 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '8px' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section style={{ padding: '100px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '40px', fontWeight: '900', marginBottom: '16px' }}>
          Ready to Transform Your <span className="gradient-text">Healthcare</span>?
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '18px', marginBottom: '40px' }}>
          Join thousands of patients and doctors already using MediConnect
        </p>
        <button
          className="btn-primary"
          onClick={() => navigate('/patient/register')}
          style={{ padding: '18px 44px', fontSize: '17px', borderRadius: '16px' }}
        >
          Start for Free Today →
        </button>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        padding: '32px 24px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '13px',
      }}>
        © 2026 MediConnect · Built with ⚕️ and AI
      </footer>
    </div>
  );
}
