import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const SPECIALIZATIONS = [
  'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedist', 'Pediatrician', 'Psychiatrist', 'Ophthalmologist',
  'ENT Specialist', 'Gynecologist', 'Pulmonologist', 'Endocrinologist',
];

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function DoctorRegister() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', experience: '', fees: '',
    qualifications: '', bio: '',
    city: '', address: '',
    lat: '', lng: '',
    availableDays: [],
    availableSlots: ['09:00 AM','10:00 AM','11:00 AM','12:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM'],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [locStatus, setLocStatus] = useState('idle'); // idle | loading | success | error
  const [locMessage, setLocMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      availableDays: f.availableDays.includes(day)
        ? f.availableDays.filter(d => d !== day)
        : [...f.availableDays, day],
    }));
  };

  // ── Detect location via browser geolocation + reverse geocoding ──
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('error');
      setLocMessage('Geolocation is not supported by your browser.');
      return;
    }

    setLocStatus('loading');
    setLocMessage('Detecting your location...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setForm(f => ({ ...f, lat: lat.toFixed(6), lng: lng.toFixed(6) }));

        // Reverse geocode to auto-fill city & address
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const geo = await resp.json();

          if (geo?.address) {
            const a = geo.address;
            const city = a.city || a.town || a.village || a.state_district || a.state || '';
            const road = a.road || a.neighbourhood || a.suburb || '';
            const area = a.suburb || a.neighbourhood || '';
            const addressParts = [road, area, a.postcode].filter(Boolean);

            setForm(f => ({
              ...f,
              city: city || f.city,
              address: addressParts.join(', ') || f.address,
            }));

            setLocStatus('success');
            setLocMessage(`📍 ${geo.display_name?.split(',').slice(0, 3).join(',') || 'Location detected'}`);
          } else {
            setLocStatus('success');
            setLocMessage('📍 Coordinates detected. Please enter city & address manually.');
          }
        } catch {
          // Geocoding failed but we still have coordinates
          setLocStatus('success');
          setLocMessage('📍 Coordinates detected. City could not be auto-filled.');
        }
      },
      (err) => {
        setLocStatus('error');
        if (err.code === 1) {
          setLocMessage('Location access denied. Please allow location or enter manually.');
        } else if (err.code === 2) {
          setLocMessage('Location unavailable. Please enter coordinates manually.');
        } else {
          setLocMessage('Location request timed out. Try again.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (!form.specialization) { setError('Please select a specialization.'); return; }
    setLoading(true);
    try {
      const payload = {
        ...form,
        experience: Number(form.experience),
        fees: Number(form.fees),
        coordinates: { lat: Number(form.lat) || 28.6139, lng: Number(form.lng) || 77.2090 },
      };
      const { data } = await api.post('/auth/doctor/register', payload);
      login(data.user, data.token);
      navigate('/doctor/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { background: 'linear-gradient(135deg,#64B5F6,#42A5F5)', boxShadow: '0 4px 20px rgba(100,181,246,0.3)' };

  // Map preview URL (static map tile)
  const hasCoords = form.lat && form.lng;
  const mapPreviewUrl = hasCoords
    ? `https://staticmap.thisistim.dev/?center=${form.lat},${form.lng}&zoom=15&size=600x200&markers=${form.lat},${form.lng}&maptype=osm`
    : null;

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', padding: '40px 24px', display: 'flex', justifyContent: 'center' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '600px', padding: '48px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{
            width: '60px', height: '60px', fontSize: '28px',
            background: 'linear-gradient(135deg, #64B5F6, #42A5F5)',
            borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', boxShadow: '0 0 30px rgba(100,181,246,0.4)',
          }}>👨‍⚕️</div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', marginBottom: '6px' }}>Doctor Registration</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Join MediConnect as a healthcare professional</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(255,107,107,0.12)', border: '1px solid rgba(255,107,107,0.3)',
            borderRadius: '10px', padding: '12px 16px', marginBottom: '24px',
            color: '#FF6B6B', fontSize: '14px',
          }}>⚠️ {error}</div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Basic Info */}
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64B5F6', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Basic Information</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" name="name" required value={form.name} onChange={handleChange} className="form-input" placeholder="Dr. John Smith" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} className="form-input" placeholder="+91 98765 43210" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" required value={form.email} onChange={handleChange} className="form-input" placeholder="doctor@hospital.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" required value={form.password} onChange={handleChange} className="form-input" placeholder="Min. 6 characters" />
          </div>

          <div className="divider" />
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64B5F6', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Professional Details</div>

          <div className="form-group">
            <label className="form-label">Specialization</label>
            <select name="specialization" required value={form.specialization} onChange={handleChange} className="form-input">
              <option value="">Select specialization...</option>
              {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Experience (years)</label>
              <input type="number" name="experience" min="0" value={form.experience} onChange={handleChange} className="form-input" placeholder="5" />
            </div>
            <div className="form-group">
              <label className="form-label">Consultation Fee (₹)</label>
              <input type="number" name="fees" min="0" value={form.fees} onChange={handleChange} className="form-input" placeholder="500" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Qualifications (e.g. MBBS, MD)</label>
            <input type="text" name="qualifications" value={form.qualifications} onChange={handleChange} className="form-input" placeholder="MBBS, MD - AIIMS Delhi" />
          </div>
          <div className="form-group">
            <label className="form-label">Short Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} className="form-input" placeholder="Tell patients about yourself..." rows="3" style={{ resize: 'vertical' }} />
          </div>

          <div className="divider" />
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64B5F6', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Clinic Location</div>

          {/* ── Detect My Location Button ── */}
          <button
            type="button"
            onClick={detectLocation}
            disabled={locStatus === 'loading'}
            style={{
              width: '100%', padding: '14px 20px', borderRadius: '14px',
              border: '2px dashed rgba(100,181,246,0.4)',
              background: locStatus === 'success'
                ? 'rgba(0,212,170,0.08)'
                : 'rgba(100,181,246,0.06)',
              cursor: locStatus === 'loading' ? 'wait' : 'pointer',
              transition: 'all 0.3s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              fontSize: '14px', fontWeight: '600',
              color: locStatus === 'success' ? '#00D4AA' : '#64B5F6',
            }}
          >
            {locStatus === 'loading' ? (
              <>
                <div className="spinner" style={{
                  width: '16px', height: '16px', borderWidth: '2px',
                  borderColor: 'rgba(100,181,246,0.2)', borderTopColor: '#64B5F6',
                }} />
                Detecting location...
              </>
            ) : locStatus === 'success' ? (
              <>
                <span style={{ fontSize: '20px' }}>✅</span>
                Location Detected — Click to Update
              </>
            ) : (
              <>
                <span style={{ fontSize: '20px' }}>📍</span>
                Detect My Clinic Location
              </>
            )}
          </button>

          {/* Location status message */}
          {locMessage && (
            <div style={{
              padding: '10px 14px', borderRadius: '10px', fontSize: '13px',
              background: locStatus === 'error'
                ? 'rgba(255,107,107,0.1)'
                : locStatus === 'success'
                  ? 'rgba(0,212,170,0.08)'
                  : 'rgba(100,181,246,0.08)',
              color: locStatus === 'error' ? '#FF6B6B' : locStatus === 'success' ? '#00D4AA' : '#64B5F6',
              border: `1px solid ${locStatus === 'error'
                ? 'rgba(255,107,107,0.25)'
                : locStatus === 'success'
                  ? 'rgba(0,212,170,0.2)'
                  : 'rgba(100,181,246,0.2)'}`,
              lineHeight: '1.4',
            }}>
              {locMessage}
            </div>
          )}

          {/* Map Preview when coords are set */}
          {hasCoords && (
            <div style={{
              borderRadius: '12px', overflow: 'hidden',
              border: '1px solid rgba(0,212,170,0.2)',
              background: 'rgba(0,0,0,0.2)',
            }}>
              <iframe
                title="Location Preview"
                width="100%"
                height="180"
                style={{ border: 'none', display: 'block', filter: 'brightness(0.85) contrast(1.1)' }}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(form.lng) - 0.01},${Number(form.lat) - 0.007},${Number(form.lng) + 0.01},${Number(form.lat) + 0.007}&layer=mapnik&marker=${form.lat},${form.lng}`}
              />
              <div style={{
                padding: '8px 14px', display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', fontSize: '12px', color: 'var(--text-secondary)',
                background: 'rgba(13,21,38,0.8)',
              }}>
                <span>📍 {Number(form.lat).toFixed(4)}, {Number(form.lng).toFixed(4)}</span>
                <span style={{ color: '#00D4AA', fontWeight: '600' }}>✓ Pin on map</span>
              </div>
            </div>
          )}

          {/* City & Address (auto-filled or manual) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">City {locStatus === 'success' && <span style={{ color: '#00D4AA', fontWeight: 400 }}>(auto-filled)</span>}</label>
              <input type="text" name="city" value={form.city} onChange={handleChange} className="form-input" placeholder="New Delhi" />
            </div>
            <div className="form-group">
              <label className="form-label">Clinic Address {locStatus === 'success' && <span style={{ color: '#00D4AA', fontWeight: 400 }}>(auto-filled)</span>}</label>
              <input type="text" name="address" value={form.address} onChange={handleChange} className="form-input" placeholder="123 Medical St." />
            </div>
          </div>

          {/* Hidden-ish lat/lng — shown as small read-only fields for transparency */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '11px' }}>Latitude</label>
              <input
                type="number" step="any" name="lat" value={form.lat}
                onChange={handleChange} className="form-input"
                placeholder="Auto-detected"
                style={{ fontSize: '13px', padding: '9px 12px', color: 'var(--text-secondary)' }}
              />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '11px' }}>Longitude</label>
              <input
                type="number" step="any" name="lng" value={form.lng}
                onChange={handleChange} className="form-input"
                placeholder="Auto-detected"
                style={{ fontSize: '13px', padding: '9px 12px', color: 'var(--text-secondary)' }}
              />
            </div>
          </div>

          <div className="divider" />
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64B5F6', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Availability</div>

          <div className="form-group">
            <label className="form-label">Available Days</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
              {DAYS.map(day => (
                <button
                  key={day} type="button"
                  onClick={() => toggleDay(day)}
                  style={{
                    padding: '6px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: '600',
                    cursor: 'pointer', transition: 'all 0.2s',
                    background: form.availableDays.includes(day) ? 'rgba(100,181,246,0.2)' : 'rgba(255,255,255,0.05)',
                    border: form.availableDays.includes(day) ? '1px solid #64B5F6' : '1px solid rgba(255,255,255,0.1)',
                    color: form.availableDays.includes(day) ? '#64B5F6' : 'var(--text-secondary)',
                  }}
                >{day.slice(0, 3)}</button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '14px', ...inputStyle }}>
            {loading ? <><div className="spinner" /> Creating profile...</> : 'Create Doctor Profile →'}
          </button>
        </form>

        <div className="divider" />
        <p style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Already registered?{' '}
          <Link to="/doctor/login" style={{ color: '#64B5F6', fontWeight: '600', textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
