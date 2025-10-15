
import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Tab, Tabs, ProgressBar } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

// Mock API service since we don't have the actual authAPI
const authAPI = {
  register: async (userData) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUser = users.find(user => user.email === userData.email);
    
    if (existingUser) {
      const error = new Error('User already exists with this email');
      error.response = { data: { error: 'User already exists with this email' } };
      throw error;
    }
    
    // Create new user
    const newUser = {
      id: Date.now(),
      ...userData,
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Generate token (just a simple mock)
    const token = btoa(JSON.stringify({ id: newUser.id, email: newUser.email }));
    
    return { data: { user: newUser, token } };
  },
  
  login: async (credentials) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === credentials.email && u.password === credentials.password);
    
    if (!user) {
      const error = new Error('Invalid email or password');
      error.response = { data: { error: 'Invalid email or password' } };
      throw error;
    }
    
    // Generate token (just a simple mock)
    const token = btoa(JSON.stringify({ id: user.id, email: user.email }));
    
    // Remove password from user object before returning
    const { password, ...userWithoutPassword } = user;
    
    return { data: { user: userWithoutPassword, token } };
  }
};

const AuthModal = ({ show, mode, onHide, onSwitchMode, onLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordScore, setPasswordScore] = useState(0);
  const navigate = useNavigate();

  // Reset form when modal is closed or mode changes
  useEffect(() => {
    if (!show) {
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: ''
      });
      setError('');
      setPasswordScore(0);
    }
  }, [show, mode]);

  // Auto-focus on first input when modal opens
  useEffect(() => {
    if (show) {
      setTimeout(() => {
        const firstInput = document.querySelector('#auth-modal input');
        firstInput && firstInput.focus();
      }, 100);
    }
  }, [show, mode]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Calculate password strength when password changes
    if (name === 'password') {
      calculatePasswordStrength(value);
    }
  };

  const calculatePasswordStrength = (password) => {
    let score = 0;
    if (!password) {
      setPasswordScore(0);
      return;
    }
    
    // Length check
    if (password.length >= 8) score += 20;
    if (password.length >= 12) score += 20;
    
    // Complexity checks
    if (/[A-Z]/.test(password)) score += 20;
    if (/[0-9]/.test(password)) score += 20;
    if (/[^A-Za-z0-9]/.test(password)) score += 20;
    
    setPasswordScore(Math.min(score, 100));
  };

  const validateForm = () => {
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    // Password validation for login
    if (mode === 'login' && formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    
    // Additional validation for registration
    if (mode === 'register') {
      if (formData.name.trim().length < 2) {
        setError('Please enter your full name');
        return false;
      }
      
      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters');
        return false;
      }
      
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return false;
      }
      
      // Phone validation (optional)
      if (formData.phone && !/^[+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
        setError('Please enter a valid phone number');
        return false;
      }
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);

    try {
      let response;
      
      if (mode === 'register') {
        response = await authAPI.register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone
        });
      } else {
        response = await authAPI.login({
          email: formData.email,
          password: formData.password
        });
      }

      onLogin(response.data.user, response.data.token);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: ''
      });
      
      onHide();
      navigate('/dashboard');
    } catch (error) {
      console.error('Auth error:', error);
      setError(error.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    onHide();
    alert('Forgot password functionality would be implemented here.');
    // You would navigate to a forgot password page here
    // navigate('/forgot-password');
  };

  return (
    <Modal show={show} onHide={onHide} centered id="auth-modal">
      <Modal.Header closeButton>
        <Modal.Title>
          {mode === 'login' ? 'Login to Your Account' : 'Create an Account'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        
        <Tabs
          activeKey={mode}
          onSelect={(k) => onSwitchMode(k)}
          className="mb-3"
        >
          <Tab eventKey="login" title="Login">
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Email Address</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  required
                />
                <div className="mt-1">
                  <Button variant="link" onClick={handleForgotPassword} className="small p-0">
                    Forgot password?
                  </Button>
                </div>
              </Form.Group>
              
              <Button 
                variant="primary" 
                type="submit" 
                className="w-100"
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </Button>
            </Form>
          </Tab>
          
          <Tab eventKey="register" title="Register">
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Email Address</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Phone Number (Optional)</Form.Label>
                <Form.Control
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Create a password (min. 8 characters)"
                  required
                />
                {formData.password && (
                  <div className="mt-2">
                    <ProgressBar 
                      now={passwordScore} 
                      variant={
                        passwordScore < 40 ? 'danger' : 
                        passwordScore < 80 ? 'warning' : 'success'
                      } 
                      className="mb-1" 
                    />
                    <small className="text-muted">
                      Password strength: {passwordScore < 40 ? 'Weak' : passwordScore < 80 ? 'Medium' : 'Strong'}
                    </small>
                  </div>
                )}
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Confirm Password</Form.Label>
                <Form.Control
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  required
                />
              </Form.Group>
              
              <Button 
                variant="primary" 
                type="submit" 
                className="w-100"
                disabled={isLoading}
              >
                {isLoading ? 'Creating Account...' : 'Register'}
              </Button>
            </Form>
          </Tab>
        </Tabs>
      </Modal.Body>
    </Modal>
  );
};

export default AuthModal;