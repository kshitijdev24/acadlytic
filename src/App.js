import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './App.css';

// Import components
import Navigation from './components/Navigation/Navigation';
import StudentDashboard from './components/Dashboard/StudentDashboard';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import FacultyDashboard from './components/Dashboard/FacultyDashboard';
import FacultyPanel from './components/Faculty/facultypanel';

// Import Guest components
import GuestStudent from './components/Guest/GuestStudent';
import GuestFaculty from './components/Guest/GuestFaculty';
import GuestAdmin from './components/Guest/GuestAdmin';
import GPAPredictionEngine from './components/GPAPrediction/GPAPredictionEngine';
import AssignmentTracker from './components/Assignments/AssignmentTracker';
import LectureCalendar from './components/Calendar/LectureCalendar';
import DoubtSupport from './components/Support/DoubtSupport';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';

// Context
import { NotificationProvider } from './context/NotificationContext';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    // Check if user is authenticated from localStorage
    const authStatus = localStorage.getItem('isAuthenticated');
    const storedUserType = localStorage.getItem('userType');
    const isGuest = localStorage.getItem('isGuest');
    
    if (authStatus === 'true' && storedUserType) {
      setIsAuthenticated(true);
      setUserType(storedUserType);
    }
  }, []);

  // Protected route component
  const ProtectedRoute = ({ children, allowedUserType }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    
    if (allowedUserType && userType !== allowedUserType) {
      return userType === 'student' ? 
        <Navigate to="/student/dashboard" replace /> : 
        <Navigate to="/admin/dashboard" replace />;
    }
    
    return children;
  };

  return (
    <NotificationProvider>
      <Router>
        <div className="App">
          {isAuthenticated && <Navigation userType={userType} />}
          <main style={{ padding: isAuthenticated || localStorage.getItem('isGuest') === 'true' ? '2rem 0' : '0' }}>
            <Routes>
            {/* Public Routes */}
            <Route path="/login" element={!isAuthenticated ? <Login /> : 
              (userType === 'student' ? <Navigate to="/student/dashboard" /> : 
               userType === 'faculty' ? <Navigate to="/faculty/dashboard" /> : 
               <Navigate to="/admin/dashboard" />)} />
            <Route path="/signup" element={!isAuthenticated ? <Signup /> : 
              (userType === 'student' ? <Navigate to="/student/dashboard" /> : <Navigate to="/admin/dashboard" />)} />
            <Route path="/" element={<Navigate to={isAuthenticated ? 
              (userType === 'student' ? "/student/dashboard" : 
               userType === 'faculty' ? "/faculty/dashboard" : "/admin/dashboard") : 
              (localStorage.getItem('isGuest') === 'true' ? 
                (localStorage.getItem('userType') === 'student' ? "/guest/student" : 
                 localStorage.getItem('userType') === 'faculty' ? "/guest/faculty" : "/guest/admin") : "/login")} />} />
            
            {/* Student Routes */}
            <Route path="/student/dashboard" element={
              <ProtectedRoute allowedUserType="student">
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/gpa-prediction" element={
              <ProtectedRoute allowedUserType="student">
                <GPAPredictionEngine />
              </ProtectedRoute>
            } />
            <Route path="/student/assignments" element={
              <ProtectedRoute allowedUserType="student">
                <AssignmentTracker />
              </ProtectedRoute>
            } />
            <Route path="/student/calendar" element={
              <ProtectedRoute allowedUserType="student">
                <LectureCalendar />
              </ProtectedRoute>
            } />
            <Route path="/student/support" element={
              <ProtectedRoute allowedUserType="student">
                <DoubtSupport />
              </ProtectedRoute>
            } />
            
            {/* Admin/Faculty Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedUserType="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/faculty" element={
              <ProtectedRoute allowedUserType="admin">
                <FacultyPanel />
              </ProtectedRoute>
            } />
            
            {/* Faculty Routes */}
            <Route path="/faculty/dashboard" element={
              <ProtectedRoute allowedUserType="faculty">
                <FacultyDashboard />
              </ProtectedRoute>
            } />
            <Route path="/faculty/courses" element={
              <ProtectedRoute allowedUserType="faculty">
                <FacultyPanel />
              </ProtectedRoute>
            } />
            <Route path="/faculty/students" element={
              <ProtectedRoute allowedUserType="faculty">
                <FacultyPanel />
              </ProtectedRoute>
            } />
            <Route path="/faculty/assignments" element={
              <ProtectedRoute allowedUserType="faculty">
                <FacultyPanel />
              </ProtectedRoute>
            } />
            <Route path="/faculty/grades" element={
              <ProtectedRoute allowedUserType="faculty">
                <FacultyPanel />
              </ProtectedRoute>
            } />
            <Route path="/admin/courses" element={
              <ProtectedRoute allowedUserType="admin">
                <FacultyPanel />
              </ProtectedRoute>
            } />
            <Route path="/admin/students" element={
              <ProtectedRoute allowedUserType="admin">
                <FacultyPanel />
              </ProtectedRoute>
            } />
            <Route path="/admin/assignments" element={
              <ProtectedRoute allowedUserType="admin">
                <AssignmentTracker />
              </ProtectedRoute>
            } />
            {/* Guest Routes */}
            <Route path="/guest/student" element={<GuestStudent />} />
            <Route path="/guest/faculty" element={<GuestFaculty />} />
            <Route path="/guest/admin" element={<GuestAdmin />} />
            
            {/* Guest Admin Routes */}
            <Route path="/guest/admin/users" element={<GuestAdmin />} />
            <Route path="/guest/admin/courses" element={<GuestAdmin />} />
            <Route path="/guest/admin/faculty" element={<GuestAdmin />} />
            <Route path="/guest/admin/reports" element={<GuestAdmin />} />
            </Routes>
          </main>
        </div>
      </Router>
    </NotificationProvider>
  );
}

export default App;
