import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Modal, Badge, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import VoiceRecorder from './VoiceRecorder';

const Report = ({ user, onAuthRequired }) => {
  const navigate = useNavigate();

  // Form data state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: '',
    urgency: 'medium',
    incident_date: new Date().toISOString().split('T')[0],
  });

  const [files, setFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [caseId, setCaseId] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [serverError, setServerError] = useState('');

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Clear server error when user starts typing
    if (serverError) {
      setServerError('');
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleTranscriptUpdate = (text) => {
    setFormData(prev => ({ ...prev, description: text }));

    // Clear validation error for description
    if (validationErrors.description) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.description;
        return newErrors;
      });
    }
  };

  const handleAIAnalysisComplete = (analysis) => {
    setFormData(prev => ({
      ...prev,
      type: analysis.incidentType || prev.type,
      urgency: analysis.urgency || prev.urgency,
      description: prev.description || analysis.description
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.title.trim()) errors.title = 'Title is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.type) errors.type = 'Incident type is required';
    if (!formData.incident_date) errors.incident_date = 'Incident date is required';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // User is already authenticated via PrivateUserRoute, but double-check
    if (!user || !user.token) {
      setMessage({
        type: 'danger',
        text: 'Session expired. Please refresh the page and try again.'
      });
      // Reload page to get fresh user data
      setTimeout(() => window.location.reload(), 2000);
      return;
    }

    // Validate form
    if (!validateForm()) {
      setMessage({
        type: 'danger',
        text: 'Please fill all required fields correctly'
      });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: '', text: '' });
    setServerError('');

    try {
      // Create FormData object to handle file uploads
      const submitData = new FormData();
      submitData.append('title', formData.title.trim());
      submitData.append('description', formData.description.trim());
      submitData.append('type', formData.type);
      submitData.append('priority', formData.urgency); // Changed from 'urgency' to 'priority'
      submitData.append('incident_date', formData.incident_date);

      // Append files if any
      files.forEach(file => {
        submitData.append('evidence', file);
      });

      // Log the form data for debugging
      for (let [key, value] of submitData.entries()) {
        console.log(key, value);
      }

      // Make API call to backend
      const response = await fetch('http://localhost:8000/api/reports', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${localStorage.getItem('token')}`,
        },
        body: submitData,
      });

      const responseData = await response.json();

      if (!response.ok) {
        // Handle server-side validation errors
        if (response.status === 400 && responseData.error) {
          setServerError(responseData.error);
          throw new Error(JSON.stringify(responseData));
        }
        throw new Error(responseData.error || `Server responded with status ${response.status}`);
      }

      setCaseId(responseData.case_id);
      setMessage({
        type: 'success',
        text: 'Incident reported successfully! Your case is being processed.'
      });

      setShowSuccessModal(true);

      // Reset form
      setFormData({
        title: '',
        description: '',
        type: '',
        urgency: 'medium',
        incident_date: new Date().toISOString().split('T')[0],
      });
      setFiles([]);
      setValidationErrors({});

    } catch (error) {
      console.error('Error reporting incident:', error);
      setMessage({
        type: 'danger',
        text: error.message || 'Failed to report incident. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getIncidentTypeBadge = (type) => {
    const variants = {
      phishing: 'warning',
      fraud: 'danger',
      theft: 'dark',
      harassment: 'primary',
      malware: 'success',
      other: 'secondary'
    };
    return variants[type] || 'secondary';
  };

  // Effect to automatically clear success message after 5 seconds
  useEffect(() => {
    if (message.type === 'success') {
      const timer = setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col lg={10}>
          <div className="text-center mb-5">
            <h1 className="display-5 fw-bold text-primary mb-3">Report Cyber Incident</h1>
            <p className="lead text-muted">
              Use our AI-powered system to quickly report and analyze cyber threats
            </p>
          </div>

          {message.text && (
            <Alert variant={message.type} className="mb-4">
              {message.text}
              {serverError && (
                <div className="mt-2">
                  <strong>Server Error:</strong> {serverError}
                </div>
              )}
            </Alert>
          )}

          <Card className="shadow-lg border-0">
            <Card.Header className="bg-primary text-white py-3">
              <h4 className="mb-0">Incident Details</h4>
            </Card.Header>
            <Card.Body className="p-4">
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Your Name</Form.Label>
                      <Form.Control
                        type="text"
                        value={user ? user.name : ''}
                        disabled
                        className="bg-light"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email Address</Form.Label>
                      <Form.Control
                        type="email"
                        value={user ? user.email : ''}
                        disabled
                        className="bg-light"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Incident Title *</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Brief title describing the incident"
                    isInvalid={!!validationErrors.title}
                    className="border-primary"
                  />
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.title}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Incident Description *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Provide detailed information about what happened"
                    isInvalid={!!validationErrors.description}
                    className="border-primary"
                  />
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.description}
                  </Form.Control.Feedback>
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Incident Type *</Form.Label>
                      <Form.Select
                        name="type"
                        value={formData.type}
                        onChange={handleInputChange}
                        isInvalid={!!validationErrors.type}
                        className="border-primary"
                      >
                        <option value="">Select incident type</option>
                        <option value="phishing">Phishing Attempt</option>
                        <option value="fraud">Online Fraud</option>
                        <option value="theft">Identity Theft</option>
                        <option value="harassment">Cyber Harassment</option>
                        <option value="malware">Malware Infection</option>
                        <option value="other">Other</option>
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {validationErrors.type}
                      </Form.Control.Feedback>
                      {formData.type && (
                        <div className="mt-2">
                          <Badge bg={getIncidentTypeBadge(formData.type)} className="text-capitalize">
                            {formData.type.replace('_', ' ')}
                          </Badge>
                        </div>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Urgency Level *</Form.Label>
                      <Form.Select
                        name="urgency"
                        value={formData.urgency}
                        onChange={handleInputChange}
                        className="border-primary"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                        <option value="critical">Critical Emergency</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-4">
                  <Form.Label>Incident Date *</Form.Label>
                  <Form.Control
                    type="date"
                    name="incident_date"
                    value={formData.incident_date}
                    onChange={handleInputChange}
                    isInvalid={!!validationErrors.incident_date}
                    className="border-primary"
                  />
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.incident_date}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Upload Evidence (Optional)</Form.Label>
                  <Form.Control
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.txt"
                    className="border-primary"
                  />
                  <Form.Text className="text-muted">
                    Supported formats: Images, Documents, Text files. Max 10MB per file.
                  </Form.Text>
                </Form.Group>

                <div className="d-grid">
                  <Button
                    variant="primary"
                    size="lg"
                    type="submit"
                    disabled={isSubmitting}
                    className="fw-bold py-3"
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Submitting Report...
                      </>
                    ) : 'Submit Cyber Incident Report'}
                  </Button>
                </div>
              </Form>

              <VoiceRecorder
                onTranscriptUpdate={handleTranscriptUpdate}
                onAnalysisComplete={handleAIAnalysisComplete}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Success Modal */}
      <Modal show={showSuccessModal} onHide={() => setShowSuccessModal(false)} centered>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>🎉 Report Submitted Successfully!</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <div className="mb-4">
              <h5>Your cyber incident has been reported</h5>
              <p className="text-muted">Case ID: <strong>{caseId}</strong></p>
            </div>
            <div className="alert alert-info">
              <h6>Next Steps:</h6>
              <ul className="text-start">
                <li>Our team will review your report within 24 hours</li>
                <li>You'll receive email updates on the investigation</li>
                <li>Check your dashboard for status updates</li>
              </ul>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowSuccessModal(false)}>
            Continue Reporting
          </Button>
          <Button variant="success" onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Report;