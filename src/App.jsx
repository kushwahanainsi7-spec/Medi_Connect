import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Landing from './pages/Landing';
import PatientLogin from './pages/auth/PatientLogin';
import PatientRegister from './pages/auth/PatientRegister';
import DoctorLogin from './pages/auth/DoctorLogin';
import DoctorRegister from './pages/auth/DoctorRegister';
import PatientDashboard from './pages/patient/Dashboard';
import FindDoctors from './pages/patient/FindDoctors';
import BookAppointment from './pages/patient/BookAppointment';
import Chatbot from './pages/patient/Chatbot';
import PatientPrescription from './pages/patient/Prescription';
import DoctorDashboard from './pages/doctor/Dashboard';
import AppointmentDetail from './pages/doctor/AppointmentDetail';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <div style={{ paddingTop: '64px' }}>
          <Routes>
            <Route path="/" element={<Landing />} />

            {/* Auth */}
            <Route path="/patient/login" element={<PatientLogin />} />
            <Route path="/patient/register" element={<PatientRegister />} />
            <Route path="/doctor/login" element={<DoctorLogin />} />
            <Route path="/doctor/register" element={<DoctorRegister />} />

            {/* Patient Portal */}
            <Route path="/patient/dashboard" element={
              <ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>
            } />
            <Route path="/patient/find-doctors" element={
              <ProtectedRoute role="patient"><FindDoctors /></ProtectedRoute>
            } />
            <Route path="/patient/book/:doctorId" element={
              <ProtectedRoute role="patient"><BookAppointment /></ProtectedRoute>
            } />
            <Route path="/patient/chat/:appointmentId" element={
              <ProtectedRoute role="patient"><Chatbot /></ProtectedRoute>
            } />
            <Route path="/patient/prescription/:appointmentId" element={
              <ProtectedRoute role="patient"><PatientPrescription /></ProtectedRoute>
            } />

            {/* Doctor Portal */}
            <Route path="/doctor/dashboard" element={
              <ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>
            } />
            <Route path="/doctor/appointment/:appointmentId" element={
              <ProtectedRoute role="doctor"><AppointmentDetail /></ProtectedRoute>
            } />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}