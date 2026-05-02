import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout, isPatient, isDoctor } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const patientLinks = [
    { to: '/patient/dashboard', label: 'Dashboard' },
    { to: '/patient/find-doctors', label: 'Find Doctors' },
  ];

  const doctorLinks = [
    { to: '/doctor/dashboard', label: 'Dashboard' },
  ];

  const links = isDoctor() ? doctorLinks : isPatient() ? patientLinks : [];

  return (
    <nav style={{
      position: 'fixed',
      top: 0, left: 0, right: 0,
      zIndex: 1000,
      background: 'rgba(10, 15, 30, 0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      padding: '0 32px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '36px', height: '36px',
          background: 'linear-gradient(135deg, #00D4AA, #00A882)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px',
          boxShadow: '0 0 20px rgba(0,212,170,0.4)',
        }}>⚕️</div>
        <span style={{
          fontSize: '20px', fontWeight: '800',
          background: 'linear-gradient(135deg, #00D4AA, #64B5F6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>MediConnect</span>
      </Link>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            style={{
              color: location.pathname === link.to ? '#00D4AA' : '#8892AA',
              textDecoration: 'none',
              fontSize: '14px',
              fontWeight: '600',
              padding: '8px 16px',
              borderRadius: '10px',
              background: location.pathname === link.to ? 'rgba(0,212,170,0.1)' : 'transparent',
              transition: 'all 0.2s',
              border: location.pathname === link.to ? '1px solid rgba(0,212,170,0.2)' : '1px solid transparent',
            }}
          >{link.label}</Link>
        ))}

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '8px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '6px 12px',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              <div style={{
                width: '28px', height: '28px',
                background: isDoctor() ? 'linear-gradient(135deg,#64B5F6,#42A5F5)' : 'linear-gradient(135deg,#00D4AA,#00A882)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: '700', color: '#fff',
              }}>
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#F0F4FF' }}>{user.name?.split(' ')[0]}</span>
              <span style={{
                fontSize: '10px', fontWeight: '700',
                color: isDoctor() ? '#64B5F6' : '#00D4AA',
                background: isDoctor() ? 'rgba(100,181,246,0.15)' : 'rgba(0,212,170,0.15)',
                padding: '2px 6px', borderRadius: '6px',
                textTransform: 'uppercase',
              }}>{user.role}</span>
            </div>
            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              Sign Out
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px', marginLeft: '8px' }}>
            <button onClick={() => navigate('/patient/login')} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              Patient Login
            </button>
            <button onClick={() => navigate('/doctor/login')} className="btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              Doctor Login
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
