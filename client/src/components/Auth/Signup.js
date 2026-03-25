import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import './Auth.css';

const Signup = () => {
  const navigate = useNavigate();
  const [userType, setUserType] = useState('student');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    studentId: '',
    department: ''
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleUserTypeChange = (type) => {
    setUserType(type);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (userType === 'student' && !formData.studentId) {
      setError('Student ID is required');
      return;
    }

    if ((userType === 'admin' || userType === 'faculty') && !formData.department) {
      setError('Department is required');
      return;
    }

    try {
      // Prepare user data for API call
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: userType,
        studentId: formData.studentId,
        department: formData.department
      };
      
      console.log('Sending registration data:', userData);
      
      // Call the register API
      const response = await authService.register(userData);
      
      console.log('Registration response:', response);
      
      // Navigate based on user role
      if (response.data.user.role === 'student') {
        navigate('/student/dashboard');
      } else if (response.data.user.role === 'faculty') {
        navigate('/faculty/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    } catch (error) {
      console.error('Registration error:', error);
      // Handle API errors
      setError(error.response?.data?.error || 'Registration failed. Please try again.');
      
      // For demo purposes, simulate successful registration if server is not running
      if (!error.response) {
        // Store user info in localStorage
        localStorage.setItem('userType', userType);
        localStorage.setItem('userEmail', formData.email);
        localStorage.setItem('userName', formData.name);
        localStorage.setItem('isAuthenticated', 'true');
        
        // Redirect to appropriate dashboard
        if (userType === 'student') {
          navigate('/student/dashboard');
        } else if (userType === 'faculty') {
          navigate('/faculty/dashboard');
        } else {
          navigate('/admin/dashboard');
        }
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Acadlytic</h1>
          <p>Academic Management System</p>
        </div>
        
        <div className="user-type-selector">
          <button 
            className={`user-type-btn ${userType === 'student' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('student')}
          >
            Student
          </button>
          <button 
            className={`user-type-btn ${userType === 'admin' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('admin')}
          >
            Admin
          </button>
          <button 
            className={`user-type-btn ${userType === 'faculty' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('faculty')}
          >
            Faculty
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <h2>Sign Up as {userType === 'student' ? 'Student' : userType === 'faculty' ? 'Faculty' : 'Admin'}</h2>
          
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter your full name"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
              required
            />
          </div>
          
          {userType === 'student' && (
            <div className="form-group">
              <label htmlFor="studentId">Student ID</label>
              <input
                type="text"
                id="studentId"
                name="studentId"
                value={formData.studentId}
                onChange={handleInputChange}
                placeholder="Enter your student ID"
                required
              />
            </div>
          )}
          
          {(userType === 'admin' || userType === 'faculty') && (
            <div className="form-group">
              <label htmlFor="department">Department</label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="English">English</option>
                <option value="Administration">Administration</option>
              </select>
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Enter your password"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Confirm your password"
              required
            />
          </div>
          
          <button type="submit" className="auth-btn">
            Sign Up
          </button>
        </form>
        
        <div className="auth-footer">
          <p>Already have an account? <a href="/login">Login</a></p>
        </div>
      </div>
    </div>
  );
};

export default Signup;