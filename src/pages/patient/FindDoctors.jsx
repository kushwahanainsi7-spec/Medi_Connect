import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../../utils/api';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const tealIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const SPECIALIZATIONS = [
  'All', 'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedist', 'Pediatrician', 'Psychiatrist', 'Ophthalmologist', 'ENT Specialist',
  'Gynecologist', 'Pulmonologist', 'Endocrinologist',
];

function MapFlyTo({ center }) {
  const map = useMap();
  useEffect(() => { map.flyTo(center, 12, { duration: 1.5 }); }, [center]);
  return null;
}

export default function FindDoctors() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [mapCenter, setMapCenter] = useState([28.6139, 77.2090]);
  const [filters, setFilters] = useState({ specialization: 'All', city: '', maxFee: 2000 });
  const [view, setView] = useState('split'); // 'map' | 'list' | 'split'

  useEffect(() => { fetchDoctors(); }, []);

  useEffect(() => { applyFilters(); }, [filters, doctors]);

  const fetchDoctors = async () => {
    try {
      const { data } = await api.get('/doctors');
      setDoctors(data.doctors || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...doctors];
    if (filters.specialization !== 'All') result = result.filter(d => d.specialization === filters.specialization);
    if (filters.city) result = result.filter(d => d.city?.toLowerCase().includes(filters.city.toLowerCase()));
    result = result.filter(d => d.fees <= filters.maxFee);
    setFiltered(result);
  };

  const handleSelectDoctor = (doc) => {
    setSelectedDoc(doc);
    if (doc.coordinates?.lat && doc.coordinates?.lng) {
      setMapCenter([doc.coordinates.lat, doc.coordinates.lng]);
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ─── Top Bar ─── */}
      <div style={{
        padding: '16px 24px',
        background: 'rgba(10,15,30,0.95)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap',
        backdropFilter: 'blur(20px)',
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#F0F4FF', flexShrink: 0 }}>
          🔍 Find Doctors
        </h2>
        <div style={{ display: 'flex', gap: '10px', flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Specialization */}
          <select
            value={filters.specialization}
            onChange={e => setFilters(f => ({ ...f, specialization: e.target.value }))}
            className="form-input"
            style={{ flex: '1', minWidth: '160px', maxWidth: '220px', padding: '9px 14px', fontSize: '13px' }}
          >
            {SPECIALIZATIONS.map(s => <option key={s}>{s}</option>)}
          </select>

          {/* City */}
          <input
            type="text" placeholder="Search by city..."
            value={filters.city}
            onChange={e => setFilters(f => ({ ...f, city: e.target.value }))}
            className="form-input"
            style={{ flex: '1', minWidth: '140px', maxWidth: '200px', padding: '9px 14px', fontSize: '13px' }}
          />

          {/* Fee Slider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Max Fee: ₹{filters.maxFee}</span>
            <input
              type="range" min="100" max="5000" step="100"
              value={filters.maxFee}
              onChange={e => setFilters(f => ({ ...f, maxFee: Number(e.target.value) }))}
              style={{ width: '100px', accentColor: '#00D4AA' }}
            />
          </div>

          <span style={{ color: 'var(--text-secondary)', fontSize: '13px', whiteSpace: 'nowrap' }}>
            {filtered.length} doctors found
          </span>
        </div>

        {/* View toggle */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '3px', flexShrink: 0 }}>
          {[['split','⊞'],['list','☰'],['map','🗺️']].map(([v,icon]) => (
            <button key={v} onClick={() => setView(v)} style={{
              padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '14px',
              background: view === v ? 'rgba(0,212,170,0.2)' : 'transparent',
              color: view === v ? '#00D4AA' : 'var(--text-secondary)',
              transition: 'all 0.2s',
            }}>{icon}</button>
          ))}
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Doctor List Panel */}
        {(view === 'list' || view === 'split') && (
          <div style={{
            width: view === 'split' ? '380px' : '100%',
            overflowY: 'auto',
            borderRight: '1px solid rgba(255,255,255,0.08)',
            background: 'var(--bg-secondary)',
          }}>
            {loading ? (
              <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <div style={{ width: '36px', height: '36px', border: '3px solid rgba(0,212,170,0.2)', borderTopColor: '#00D4AA', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
                Loading doctors...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔍</div>
                <p>No doctors match your filters</p>
              </div>
            ) : (
              filtered.map(doc => (
                <DoctorCard
                  key={doc._id}
                  doc={doc}
                  selected={selectedDoc?._id === doc._id}
                  onClick={() => handleSelectDoctor(doc)}
                  onBook={() => navigate(`/patient/book/${doc._id}`)}
                />
              ))
            )}
          </div>
        )}

        {/* Map Panel */}
        {(view === 'map' || view === 'split') && (
          <div style={{ flex: 1, position: 'relative' }}>
            <MapContainer
              center={mapCenter}
              zoom={11}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='© OpenStreetMap'
              />
              <MapFlyTo center={mapCenter} />
              {filtered.map(doc => {
                if (!doc.coordinates?.lat) return null;
                return (
                  <Marker
                    key={doc._id}
                    position={[doc.coordinates.lat, doc.coordinates.lng]}
                    icon={tealIcon}
                    eventHandlers={{ click: () => handleSelectDoctor(doc) }}
                  >
                    <Popup>
                      <div style={{ minWidth: '200px' }}>
                        <div style={{ fontWeight: '700', fontSize: '14px', color: '#F0F4FF', marginBottom: '4px' }}>
                          Dr. {doc.name}
                        </div>
                        <div style={{ color: '#00D4AA', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
                          {doc.specialization}
                        </div>
                        <div style={{ color: '#8892AA', fontSize: '12px', marginBottom: '8px' }}>
                          {doc.city} · ₹{doc.fees} · {doc.experience}y exp
                        </div>
                        <button
                          onClick={() => navigate(`/patient/book/${doc._id}`)}
                          style={{
                            background: 'linear-gradient(135deg,#00D4AA,#00A882)',
                            color: '#fff', border: 'none', borderRadius: '8px',
                            padding: '7px 14px', fontSize: '12px', fontWeight: '700',
                            cursor: 'pointer', width: '100%',
                          }}
                        >Book Appointment</button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        )}
      </div>
    </div>
  );
}

function DoctorCard({ doc, selected, onClick, onBook }) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: '20px', cursor: 'pointer', transition: 'all 0.2s',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: selected ? 'rgba(0,212,170,0.06)' : 'transparent',
        borderLeft: selected ? '3px solid #00D4AA' : '3px solid transparent',
      }}
    >
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        {/* Avatar */}
        <div style={{
          width: '52px', height: '52px', borderRadius: '14px', flexShrink: 0,
          background: 'linear-gradient(135deg, #00D4AA22, #00A88222)',
          border: '1px solid rgba(0,212,170,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '22px',
        }}>👨‍⚕️</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '3px' }}>Dr. {doc.name}</div>
          <div style={{ color: '#00D4AA', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>{doc.specialization}</div>
          <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-secondary)', flexWrap: 'wrap', marginBottom: '10px' }}>
            <span>📍 {doc.city || 'N/A'}</span>
            <span>💼 {doc.experience}y exp</span>
            <span>⭐ 4.{Math.floor(Math.random() * 5) + 5}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: '700', color: '#00D4AA', fontSize: '15px' }}>₹{doc.fees}</span>
            <button
              onClick={(e) => { e.stopPropagation(); onBook(); }}
              className="btn-primary"
              style={{ padding: '7px 16px', fontSize: '12px', borderRadius: '8px' }}
            >Book Now</button>
          </div>
        </div>
      </div>
    </div>
  );
}
