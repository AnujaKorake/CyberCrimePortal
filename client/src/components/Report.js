import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Modal, Badge, ProgressBar } from 'react-bootstrap';
import VoiceRecorder from './VoiceRecorder';

const Report = ({ user, onAuthRequired }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'other',
    urgency: 'medium',
    incident_date: new Date().toISOString().split('T')[0],
    evidence_files: [],
    suspect_details: {
      name: '',
      contact: '',
      bank_account: '',
      address: '',
      other_details: ''
    },
    financial_details: {
      bank_name: '',
      transaction_id: '',
      transaction_date: '',
      amount: ''
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [caseId, setCaseId] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadProgress, setUploadProgress] = useState(0);

  const steps = [
    { title: 'Basic Information', icon: '📝' },
    { title: 'Incident Details', icon: '🔍' },
    { title: 'Evidence & Documentation', icon: '📁' },
    { title: 'Review & Submit', icon: '✅' }
  ];

  const generateCaseId = () => {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 8);
    return `CS-${timestamp}-${randomStr}`.toUpperCase();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith('suspect_')) {
      const field = name.replace('suspect_', '');
      setFormData(prev => ({
        ...prev,
        suspect_details: {
          ...prev.suspect_details,
          [field]: value
        }
      }));
    } else if (name.startsWith('financial_')) {
      const field = name.replace('financial_', '');
      setFormData(prev => ({
        ...prev,
        financial_details: {
          ...prev.financial_details,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    // Only accept images for now
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      const maxSize = 5 * 1024 * 1024; // 5MB for images

      if (!validTypes.includes(file.type)) {
        setMessage({
          type: 'danger',
          text: `File ${file.name} is not a supported format. Please upload JPEG or PNG images only.`
        });
        return false;
      }

      if (file.size > maxSize) {
        setMessage({
          type: 'danger',
          text: `File ${file.name} exceeds the 5MB size limit.`
        });
        return false;
      }

      return true;
    });

    if (validFiles.length > 0) {
      setUploadProgress(10);
      
      // Convert files to base64
      const filePromises = validFiles.map(file => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            resolve({
              name: file.name,
              type: file.type,
              size: file.size,
              data: event.target.result // base64 string
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      try {
        const base64Files = await Promise.all(filePromises);
        setUploadProgress(100);
        
        setFormData(prev => ({
          ...prev,
          evidence_files: [...prev.evidence_files, ...base64Files]
        }));
        
        setMessage({
          type: 'success',
          text: `Successfully uploaded ${validFiles.length} file(s)`
        });
        
        setTimeout(() => setUploadProgress(0), 1000);
      } catch (error) {
        console.error('Error converting files:', error);
        setMessage({
          type: 'danger',
          text: 'Error processing files. Please try again.'
        });
        setUploadProgress(0);
      }
    }
  };

  const handleTranscriptUpdate = (text) => {
    setFormData(prev => ({ ...prev, description: text }));
  };

  const handleAIAnalysisComplete = (analysis) => {
    setFormData(prev => ({
      ...prev,
      type: analysis.incidentType || 'other',
      urgency: analysis.urgency || 'medium',
      description: prev.description || analysis.transcript || '',
      title: prev.title || (analysis.incidentType ? `AI-Detected ${analysis.incidentType.charAt(0).toUpperCase() + analysis.incidentType.slice(1)} Incident` : '')
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.title.trim().length >= 5;
      case 2:
        return formData.description.trim().length >= 200;
      case 3:
        return true; // Files are optional
      case 4:
        return formData.title.trim().length >= 5 && formData.description.trim().length >= 200;
      default:
        return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // User is already authenticated via PrivateUserRoute, but double-check
    if (!user || !user.token) {
      setMessage({
        type: 'danger',
        text: 'Please make sure you are logged in to submit a report.'
      });
      return;
    }

    if (!validateStep(4)) {
      setMessage({
        type: 'danger',
        text: 'Please complete all required fields with valid information.'
      });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

      // Send as JSON with base64 encoded images
      const submitData = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        priority: formData.urgency,
        incident_date: formData.incident_date,
        suspect_details: formData.suspect_details,
        financial_details: formData.financial_details,
        evidence_files: formData.evidence_files || [] // base64 encoded files
      };
      
      console.log('Submitting report with', formData.evidence_files?.length || 0, 'file(s) as base64');

      const response = await fetch(`${API_BASE_URL}/reports`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${user.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submitData)
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          // Authentication failed - show error but don't redirect
          setMessage({
            type: 'danger',
            text: 'Authentication error. Please try refreshing the page. If the problem persists, you may need to log in again.'
          });
          throw new Error('Authentication failed. Please refresh and try again.');
        }

        let errorText;
        try {
          errorText = await response.text();
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || `Server error: ${response.status}`);
        } catch (parseError) {
          throw new Error(errorText || `Server returned ${response.status} ${response.statusText}`);
        }
      }

      const data = await response.json();

      // Backend auto-generates and returns the case_id
      const finalCaseId = data.caseId || data.case_id || 'N/A';
      setCaseId(finalCaseId);

      setMessage({
        type: 'success',
        text: 'Incident reported successfully! Your case is being processed.'
      });

      setShowSuccessModal(true);

      // Reset form
      setFormData({
        title: '',
        description: '',
        type: 'other',
        urgency: 'medium',
        incident_date: new Date().toISOString().split('T')[0],
        evidence_files: [],
        suspect_details: {
          name: '',
          contact: '',
          bank_account: '',
          address: '',
          other_details: ''
        },
        financial_details: {
          bank_name: '',
          transaction_id: '',
          transaction_date: '',
          amount: ''
        }
      });

      setCurrentStep(1);

    } catch (error) {
      console.error('Error reporting incident:', error);
      
      // Check if it's a network/connection error
      if (error.message.includes('fetch') || error.name === 'TypeError') {
        setMessage({
          type: 'danger',
          text: '⚠️ Cannot connect to server. Please ensure the backend server is running on http://localhost:8000. See instructions below.'
        });
      } else {
        setMessage({
          type: 'danger',
          text: error.message || 'Failed to report incident. Please try again.'
        });
      }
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
      hacking: 'info',
      social_engineering: 'secondary',
      other: 'secondary'
    };
    return variants[type] || 'secondary';
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="step-content">
            <h5 className="mb-4">Basic Incident Information</h5>
            <Form.Group className="mb-3">
              <Form.Label>Incident Title *</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Brief title describing the incident"
                required
                className="border-primary"
                autoComplete="off"
                minLength={5}
              />
              <Form.Text className="text-muted">
                Minimum 5 characters required
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Incident Type</Form.Label>
              <Form.Select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                required
                className="border-primary"
                autoComplete="off"
              >
                <option value="phishing">Phishing Attack</option>
                <option value="fraud">Financial Fraud</option>
                <option value="theft">Data Theft</option>
                <option value="harassment">Cyber Harassment</option>
                <option value="malware">Malware Infection</option>
                <option value="hacking">Unauthorized Access</option>
                <option value="social_engineering">Social Engineering</option>
                <option value="other">Other Cyber Crime</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Urgency Level *</Form.Label>
              <Form.Select
                name="urgency"
                value={formData.urgency}
                onChange={handleInputChange}
                required
                className="border-primary"
                autoComplete="off"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="critical">Critical Emergency</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Incident Date *</Form.Label>
              <Form.Control
                type="date"
                name="incident_date"
                value={formData.incident_date}
                onChange={handleInputChange}
                required
                className="border-primary"
                autoComplete="off"
                max={new Date().toISOString().split('T')[0]}
              />
              <Form.Text className="text-muted">
                Cannot select a future date
              </Form.Text>
            </Form.Group>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <h5 className="mb-4">Incident Details</h5>
            <Form.Group className="mb-3">
              <Form.Label>Incident Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={6}
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Provide detailed information about what happened, when, and how. Include any relevant details that could help investigators."
                required
                className="border-primary"
                autoComplete="off"
                minLength={200}
              />
              <Form.Text className="text-muted">
                Minimum 200 characters required. Avoid special characters (#$@^*`’’~|!)
              </Form.Text>
            </Form.Group>

            <div className="mb-4">
              <h6 className="mb-3">Voice Description</h6>
              <VoiceRecorder
                onTranscriptUpdate={handleTranscriptUpdate}
                onAnalysisComplete={handleAIAnalysisComplete}
              />
              <Form.Text className="text-muted">
                Use voice recording to describe the incident. Our AI will analyze and categorize your report.
              </Form.Text>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="step-content">
            <h5 className="mb-4">Evidence & Documentation</h5>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label>Upload Evidence Images</Form.Label>
                  <Form.Control
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleFileUpload}
                    className="border-primary"
                  />
                  <Form.Text className="text-muted">
                    Upload screenshots or photos as evidence (Max 5MB per image, JPEG/PNG only)
                  </Form.Text>
                  {uploadProgress > 0 && (
                    <ProgressBar now={uploadProgress} label={`${uploadProgress}%`} className="mt-2" />
                  )}
                  {formData.evidence_files.length > 0 && (
                    <div className="mt-2">
                      <strong>Uploaded files:</strong>
                      <ul className="small">
                        {formData.evidence_files.map((file, index) => (
                          <li key={index}>{file.name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>National ID Proof *</Form.Label>
                  <Form.Control
                    type="file"
                    required={currentStep === 4}
                    className="border-primary"
                  />
                  <Form.Text className="text-muted">
                    Upload Aadhar, Voter ID, Driving License, Passport or PAN Card (Max 5MB, JPEG, PNG)
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            <hr className="my-4" />

            <h6 className="mb-3">Financial Fraud Details (If Applicable)</h6>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Bank/Wallet/Merchant Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="financial_bank_name"
                    value={formData.financial_details.bank_name}
                    onChange={handleInputChange}
                    className="border-primary"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Transaction ID/UTR Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="financial_transaction_id"
                    value={formData.financial_details.transaction_id}
                    onChange={handleInputChange}
                    className="border-primary"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Transaction Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="financial_transaction_date"
                    value={formData.financial_details.transaction_date}
                    onChange={handleInputChange}
                    className="border-primary"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Amount Involved</Form.Label>
                  <Form.Control
                    type="number"
                    name="financial_amount"
                    value={formData.financial_details.amount}
                    onChange={handleInputChange}
                    className="border-primary"
                  />
                </Form.Group>
              </Col>
            </Row>

            <hr className="my-4" />

            <h6 className="mb-3">Suspect Details (If Available)</h6>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Suspect Name/Handle</Form.Label>
                  <Form.Control
                    type="text"
                    name="suspect_name"
                    value={formData.suspect_details.name}
                    onChange={handleInputChange}
                    className="border-primary"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Contact Information</Form.Label>
                  <Form.Control
                    type="text"
                    name="suspect_contact"
                    value={formData.suspect_details.contact}
                    onChange={handleInputChange}
                    className="border-primary"
                    placeholder="Phone, Email, or Social Media"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Bank Account Details (If Known)</Form.Label>
              <Form.Control
                type="text"
                name="suspect_bank_account"
                value={formData.suspect_details.bank_account}
                onChange={handleInputChange}
                className="border-primary"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Address (If Known)</Form.Label>
              <Form.Control
                type="text"
                name="suspect_address"
                value={formData.suspect_details.address}
                onChange={handleInputChange}
                className="border-primary"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Other Identifying Information</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="suspect_other_details"
                value={formData.suspect_details.other_details}
                onChange={handleInputChange}
                className="border-primary"
                placeholder="Any other details that could help identify the suspect"
              />
            </Form.Group>
          </div>
        );

      case 4:
        return (
          <div className="step-content">
            <h5 className="mb-4">Review Your Report</h5>

            <div className="alert alert-info">
              <h6>Please verify all information before submitting</h6>
              <p className="mb-0">Ensure all details are accurate to facilitate quick processing of your complaint.</p>
            </div>

            <Row>
              <Col md={6}>
                <h6>Basic Information</h6>
                <p><strong>Title:</strong> {formData.title}</p>
                <p><strong>Type:</strong> <Badge bg={getIncidentTypeBadge(formData.type)}>{formData.type.replace('_', ' ')}</Badge></p>
                <p><strong>Urgency:</strong> {formData.urgency}</p>
                <p><strong>Incident Date:</strong> {new Date(formData.incident_date).toLocaleDateString()}</p>
              </Col>

              <Col md={6}>
                <h6>Your Information</h6>
                <p><strong>Name:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Phone:</strong> {user.phone || 'Not provided'}</p>
              </Col>
            </Row>

            <hr />

            <h6>Incident Description</h6>
            <div className="border rounded p-3 bg-light">
              {formData.description || <span className="text-muted">No description provided</span>}
            </div>

            <hr />

            <h6>Evidence Files</h6>
            <p>{formData.evidence_files.length} file(s) attached</p>

            {(formData.financial_details.bank_name || formData.financial_details.transaction_id) && (
              <>
                <hr />
                <h6>Financial Details</h6>
                <Row>
                  <Col md={6}>
                    <p><strong>Bank/Wallet:</strong> {formData.financial_details.bank_name || 'Not provided'}</p>
                    <p><strong>Transaction ID:</strong> {formData.financial_details.transaction_id || 'Not provided'}</p>
                  </Col>
                  <Col md={6}>
                    <p><strong>Transaction Date:</strong> {formData.financial_details.transaction_date || 'Not provided'}</p>
                    <p><strong>Amount:</strong> {formData.financial_details.amount ? `₹${formData.financial_details.amount}` : 'Not provided'}</p>
                  </Col>
                </Row>
              </>
            )}

            {(formData.suspect_details.name || formData.suspect_details.contact) && (
              <>
                <hr />
                <h6>Suspect Information</h6>
                <Row>
                  <Col md={6}>
                    <p><strong>Name/Handle:</strong> {formData.suspect_details.name || 'Not provided'}</p>
                    <p><strong>Contact:</strong> {formData.suspect_details.contact || 'Not provided'}</p>
                  </Col>
                  <Col md={6}>
                    <p><strong>Bank Account:</strong> {formData.suspect_details.bank_account || 'Not provided'}</p>
                    <p><strong>Address:</strong> {formData.suspect_details.address || 'Not provided'}</p>
                  </Col>
                </Row>
                {formData.suspect_details.other_details && (
                  <p><strong>Other Details:</strong> {formData.suspect_details.other_details}</p>
                )}
              </>
            )}

            <div className="alert alert-warning mt-4">
              <Form.Check
                type="checkbox"
                id="declaration"
                label="I declare that the information provided is true and correct to the best of my knowledge. I understand that providing false information could make me liable to penal actions under Indian Laws."
                required
              />
            </div>
          </div>
        );

      default:
        return <div>Invalid step</div>;
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col lg={10}>
          <div className="text-center mb-5">
            <h1 className="display-5 fw-bold text-primary mb-3">Report Cyber Crime Incident</h1>
            <p className="lead text-muted">
              File a formal complaint with the National Cyber Crime Reporting Portal
            </p>
          </div>

          {message.text && (
            <Alert variant={message.type} className="mb-4" dismissible onClose={() => setMessage({ type: '', text: '' })}>
              {message.text}
            </Alert>
          )}

          <Card className="shadow-lg border-0">
            <Card.Header className="bg-primary text-white py-3">
              <h4 className="mb-0">Cyber Crime Complaint Form</h4>
            </Card.Header>

            <Card.Body className="p-4">
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="d-flex justify-content-between mb-2">
                  {steps.map((step, index) => (
                    <div key={index} className={`text-center ${currentStep > index + 1 ? 'text-success' : ''}`}>
                      <div className="fs-4">{step.icon}</div>
                      <small className="d-block">{step.title}</small>
                      <div className={`mt-1 mx-auto rounded-circle ${currentStep > index + 1 ? 'bg-success' : currentStep === index + 1 ? 'bg-primary' : 'bg-secondary'}`} style={{ width: '10px', height: '10px' }}></div>
                    </div>
                  ))}
                </div>
                <ProgressBar now={(currentStep / steps.length) * 100} className="mb-4" />
              </div>

              <Form onSubmit={handleSubmit}>
                {renderStep()}

                <div className="d-flex justify-content-between mt-4">
                  <Button
                    variant="outline-secondary"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                  >
                    Previous
                  </Button>

                  {currentStep < steps.length ? (
                    <Button
                      variant="primary"
                      onClick={nextStep}
                      disabled={!validateStep(currentStep)}
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      variant="success"
                      type="submit"
                      disabled={isSubmitting}
                      className="fw-bold"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Submitting Report...
                        </>
                      ) : (
                        'Submit Cyber Crime Report'
                      )}
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>

          <div className="mt-4 p-3 bg-light rounded">
            <h6 className="text-primary">Important Information</h6>
            <ul className="small mb-0">
              <li>All information provided will be encrypted and securely transmitted</li>
              <li>Your complaint will be handled by appropriate law enforcement authorities</li>
              <li>False complaints may lead to legal consequences under Indian law</li>
              <li>For emergencies, please contact your local police or dial 112</li>
            </ul>
          </div>
        </Col>
      </Row>

      <Modal show={showSuccessModal} onHide={() => setShowSuccessModal(false)} centered size="lg">
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>🎉 Report Submitted Successfully!</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <div className="mb-4">
              <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '3rem' }}></i>
              <h5 className="mt-3 text-success fw-bold">Your Cyber Crime Complaint Has Been Registered</h5>
              <div className="mt-3 p-3 bg-light rounded">
                <p className="mb-1 text-muted">Your Case ID:</p>
                <h4 className="text-dark fw-bold">{caseId}</h4>
                <small className="text-muted">Please save this ID for future reference</small>
              </div>
              <div className="alert alert-info text-start mt-4">
                <h6>📋 Important Next Steps:</h6>
                <ul className="mb-0">
                  <li><strong>Save your case ID</strong> for all future references and communications</li>
                  <li>Your complaint will be reviewed by cyber crime investigators within <strong>24 hours</strong></li>
                  <li>You will receive <strong>email updates</strong> on the investigation progress</li>
                  <li>Check your dashboard regularly for status updates and requests for additional information</li>
                  <li>For urgent matters, quote your case ID when contacting cyber crime helpline at <strong>1930</strong></li>
                </ul>
              </div>
              <div className="alert alert-success text-start mt-3">
                <p className="mb-0">✅ <strong>What happens next?</strong> Our team will review your report and contact you if additional information is needed. You can track the status anytime.</p>
              </div>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer className="justify-content-center">
          <Button 
            variant="success" 
            size="lg"
            onClick={() => setShowSuccessModal(false)}
            className="px-5"
          >
            Got It! Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};
 
export default Report;