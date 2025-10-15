// components/AdminLogin.js
import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminLogin = ({ onAdminLogin }) => {
  const [email, setEmail] = useState('admin@cybersafe.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Admin login API call
      const res = await axios.post('http://localhost:8000/api/admin/login', {
        email,
        password,
      });

      // Check if login is successful
      if (res.data && res.data.admin && res.data.token) {
        // Save token and admin info
        localStorage.setItem('adminToken', res.data.token);
        localStorage.setItem('adminUser', JSON.stringify(res.data.admin));

        if (onAdminLogin) onAdminLogin(res.data.admin);

        navigate('/admin/dashboard');
      } else {
        setError('Login failed. Please check credentials.');
      }
    } catch (err) {
      // Proper error handling
      if (err.response) {
        setError(err.response.data?.error || 'Invalid admin credentials.');
      } else {
        setError('Server not reachable. Check backend.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <Row className="justify-content-center w-100">
        <Col md={6} lg={4}>
          <Card className="shadow border-0">
            <Card.Header className="bg-dark text-white text-center py-4">
              <h3 className="mb-0">CyberGuard Admin</h3>
              <p className="mb-0">Secure Admin Login</p>
            </Card.Header>
            <Card.Body className="p-4">
              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter admin email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="email"
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="current-password"
                  />
                </Form.Group>

                <Button
                  variant="dark"
                  type="submit"
                  className="w-100 py-2 d-flex align-items-center justify-content-center"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </Form>

              <div className="text-center mt-4">
                <p className="text-muted small">
                  Access restricted to authorized personnel only.
                </p>
                <p className="text-muted small">
                  Default: admin@cybersafe.com / admin123
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminLogin;