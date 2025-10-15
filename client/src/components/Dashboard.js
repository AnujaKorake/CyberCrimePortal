
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Container, Row, Col, Card, Table, Alert, Button, Badge, Form, InputGroup, Modal, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Send, Robot, Trash, Clock, Eye, FileEarmarkText, ShieldCheck, ExclamationTriangle, GraphUp, Mic } from 'react-bootstrap-icons';
import FullChatbot from './Chatbot'; // Import the full AI-powered chatbot

// VoiceRecorder component implementation
const VoiceRecorder = ({ onReportSubmit }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [transcript, setTranscript] = useState('');
    const [incidentType, setIncidentType] = useState('phishing');
    const [fraudRisk, setFraudRisk] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const startRecording = () => {
        setIsRecording(true);
        // Simulate recording process
        setTimeout(() => {
            setIsRecording(false);
            setAudioBlob(new Blob());
            setTranscript("I received a suspicious email asking for my bank details. The sender claimed to be from my bank but the email address looked suspicious.");
            setFraudRisk(75);
        }, 3000);
    };

    const submitReport = async () => {
        setIsSubmitting(true);
        try {
            await onReportSubmit({
                transcript,
                incidentType,
                fraudRisk
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <div className="text-center mb-3">
                {isRecording ? (
                    <div>
                        <div className="mb-2">Recording... Speak now</div>
                        <div className="p-3 bg-danger rounded-circle d-inline-block">
                            <Mic size={30} className="text-white" />
                        </div>
                        <Button variant="danger" className="mt-3" onClick={() => setIsRecording(false)}>
                            Stop Recording
                        </Button>
                    </div>
                ) : (
                    <div>
                        <div className="mb-2">Click to start recording your incident report</div>
                        <Button variant="primary" onClick={startRecording} disabled={isSubmitting}>
                            Start Recording
                        </Button>
                    </div>
                )}
            </div>

            {audioBlob && (
                <div>
                    <Form.Group className="mb-3">
                        <Form.Label>Incident Type</Form.Label>
                        <Form.Select
                            value={incidentType}
                            onChange={(e) => setIncidentType(e.target.value)}
                            disabled={isSubmitting}
                        >
                            <option value="phishing">Phishing</option>
                            <option value="fraud">Fraud</option>
                            <option value="malware">Malware</option>
                            <option value="hacking">Hacking</option>
                            <option value="social_engineering">Social Engineering</option>
                            <option value="other">Other</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Transcript</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            value={transcript}
                            onChange={(e) => setTranscript(e.target.value)}
                            disabled={isSubmitting}
                        />
                    </Form.Group>

                    <div className="mb-3">
                        <strong>AI Fraud Risk Assessment: </strong>
                        <Badge bg={fraudRisk > 60 ? 'danger' : fraudRisk > 30 ? 'warning' : 'success'}>
                            {fraudRisk}% Risk
                        </Badge>
                    </div>

                    <Button
                        variant="success"
                        onClick={submitReport}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner animation="border" size="sm" className="me-2" />
                                Submitting...
                            </>
                        ) : 'Submit Report'}
                    </Button>
                </div>
            )}
        </div>
    );
};

// Safety tips data
const safetyTips = {
    phishing: [
        "Don't click on suspicious links.",
        "Verify sender email addresses before replying.",
        "Avoid sharing personal info via email."
    ],
    fraud: [
        "Check website authenticity before transactions.",
        "Use secure payment methods.",
        "Avoid offers that are too good to be true."
    ],
    malware: [
        "Keep your antivirus updated.",
        "Don't download files from untrusted sources.",
        "Update your operating system regularly."
    ],
    hacking: [
        "Enable two-factor authentication.",
        "Regularly update passwords.",
        "Monitor login activity."
    ],
    social_engineering: [
        "Be cautious with unknown callers.",
        "Don't share personal info on public platforms.",
        "Always verify requests for sensitive info."
    ],
    other: [
        "Stay vigilant online.",
        "Use strong, unique passwords.",
        "Regularly update your security settings."
    ],
    default: [
        "Stay vigilant online.",
        "Use strong, unique passwords.",
        "Regularly update your security settings."
    ]
};

const Dashboard = ({ user, onAuthRequired, onUpdateProfile }) => {
    const [incidents, setIncidents] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        rejected: 0
    });
    const [showChatbot, setShowChatbot] = useState(false);
    const [cyberTips, setCyberTips] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const profileData = useRef({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        preferences: {
            emailNotifications: user?.preferences?.emailNotifications || true,
            smsNotifications: user?.preferences?.smsNotifications || false
        }
    });
    const trendsSectionRef = useRef(null);
    const navigate = useNavigate();


    // Fetch user incidents from the database
    const fetchUserIncidents = useCallback(async () => {
        if (!user || !user.token) {
            console.log('No user or token found');
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError('');
            
            console.log('Fetching incidents with token:', user.token ? 'Token exists' : 'No token');
            console.log('Token value:', user.token ? user.token.substring(0, 10) + '...' : 'No token');
            
            const response = await fetch('http://localhost:8000/api/incidents/my-reports', {
                headers: {
                    'Authorization': `Token ${user.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();

                // Handle both array and object response formats
                let incidentsData = [];

                if (Array.isArray(data)) {
                    incidentsData = data;
                } else if (data && Array.isArray(data.reports)) {
                    incidentsData = data.reports;
                } else if (data && Array.isArray(data.incidents)) {
                    incidentsData = data.incidents;
                }

                setIncidents(incidentsData);

                // Calculate stats
                setStats({
                    total: incidentsData.length,
                    pending: incidentsData.filter(i =>
                        i.status === 'Pending' || i.status === 'pending').length,
                    inProgress: incidentsData.filter(i =>
                        i.status === 'In Progress' || i.status === 'in_progress').length,
                    resolved: incidentsData.filter(i =>
                        i.status === 'Resolved' || i.status === 'resolved').length,
                    rejected: incidentsData.filter(i =>
                        i.status === 'Rejected' || i.status === 'rejected').length
                });
            } else if (response.status === 401) {
                console.error('Authentication failed - token may be invalid');
                setError('Authentication error. Please log out and log back in to refresh your session.');
                setIncidents([]);
                setStats({ total: 0, pending: 0, inProgress: 0, resolved: 0, rejected: 0 });
            } else if (response.status === 404) {
                // No reports found is not an error - just set empty array
                setIncidents([]);
                setStats({
                    total: 0,
                    pending: 0,
                    inProgress: 0,
                    resolved: 0,
                    rejected: 0
                });
            } else {
                try {
                    const errorData = await response.json();
                    setError(errorData.message || 'Failed to fetch incident reports');
                } catch {
                    setError(`Server error: ${response.status} ${response.statusText}`);
                }
                setIncidents([]);
            }
        } catch (error) {
            console.error('Error fetching incidents:', error);
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                setError('Cannot connect to server. Please ensure the backend server is running on http://localhost:8000');
            } else {
                setError('Network error. Please check your connection and try again.');
            }
            setIncidents([]);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    // Add this function to handle report submission from VoiceRecorder
    const handleVoiceReportSubmit = async (reportData) => {
        try {
            // Create a new incident report
            const response = await fetch('http://localhost:8000/api/incidents/report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${user.token}`
                },
                body: JSON.stringify({
                    title: `${reportData.incidentType} Incident Report`,
                    type: reportData.incidentType,
                    description: reportData.transcript,
                    priority: reportData.fraudRisk > 60 ? 'high' : reportData.fraudRisk > 30 ? 'medium' : 'low',
                    incident_date: new Date().toISOString().split('T')[0]
                })
            });

            if (response.ok) {
                const newIncident = await response.json();
                setSuccess('Report submitted successfully!');

                // Refresh data
                await fetchUserIncidents();
                setShowVoiceRecorder(false);
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to submit report');
            }
        } catch (error) {
            console.error('Error submitting report:', error);
            setError(`Failed to submit report: ${error.message}`);
        }
    };

    // Memoize the getRandomTips function with useCallback
    const getRandomTips = useCallback((type) => {
        const tips = safetyTips[type] || safetyTips.default;
        return [...tips].sort(() => 0.5 - Math.random()).slice(0, 2);
    }, []);

    useEffect(() => {
        if (!user) {
            console.log('No user found in Dashboard useEffect');
            return;
        }

        const fetchInitialData = async () => {
            await fetchUserIncidents();

            // Mock data for cybercrime trends
            const mockTrendData = [
                { name: 'Phishing', Reports: 45 },
                { name: 'Online Fraud', Reports: 32 },
                { name: 'Identity Theft', Reports: 28 },
                { name: 'Malware', Reports: 22 },
                { name: 'Social Engineering', Reports: 18 },
                { name: 'Other', Reports: 15 }
            ];

            setTrendData(mockTrendData);

            // Set initial safety tips
            if (incidents && incidents.length > 0) {
                const randomType = incidents[Math.floor(Math.random() * incidents.length)].type;
                setCyberTips(getRandomTips(randomType));
            } else {
                setCyberTips(getRandomTips('default'));
            }
        };

        fetchInitialData();
    }, [user, getRandomTips, fetchUserIncidents]);

    // Separate useEffect for the tip rotation to fix the dependency warning
    useEffect(() => {
        // Rotate tips every 30 seconds
        const tipInterval = setInterval(() => {
            if (incidents && incidents.length > 0) {
                const randomType = incidents[Math.floor(Math.random() * incidents.length)].type;
                setCyberTips(getRandomTips(randomType));
            } else {
                setCyberTips(getRandomTips('default'));
            }
        }, 30000);

        return () => clearInterval(tipInterval);
    }, [incidents, getRandomTips]);

    const handleReportIncident = () => {
        navigate('/report');
    };

    const handleViewAwareness = () => {
        navigate('/awareness');
    };

    const handleViewDetails = (id) => {
        navigate(`/report/${id}`);
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            await onUpdateProfile(profileData.current);
            setShowProfileModal(false);
            setSuccess('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating profile:', error);
            setError('Failed to update profile. Please try again.');
        }
    };

    const scrollToTrends = () => {
        trendsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const getStatusBadge = (status) => {
        const statusLower = status.toLowerCase();
        const variants = {
            'pending': 'secondary',
            'in progress': 'warning',
            'in_progress': 'warning',
            'resolved': 'success',
            'rejected': 'danger'
        };
        return variants[statusLower] || 'secondary';
    };

    const getUrgencyBadge = (priority) => {
        const priorityLower = priority.toLowerCase();
        const variants = {
            'low': 'success',
            'medium': 'warning',
            'high': 'danger',
            'critical': 'dark'
        };
        return variants[priorityLower] || 'secondary';
    };

    const formatStatus = (status) => {
        const statusMap = {
            'pending': 'Pending',
            'in_progress': 'In Progress',
            'resolved': 'Resolved',
            'rejected': 'Rejected'
        };
        return statusMap[status.toLowerCase()] || status;
    };

    // Clear messages after 5 seconds
    useEffect(() => {
        if (error || success) {
            const timer = setTimeout(() => {
                setError('');
                setSuccess('');
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [error, success]);

    if (!user) {
        return (
            <Container className="py-5">
                <Alert variant="warning">
                    Please log in to view your dashboard.
                </Alert>
            </Container>
        );
    }

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#FF6B6B'];

    return (
        <Container className="py-4">
            {/* Header Section */}
            <Row className="mb-4 align-items-center">
                <Col md={8}>
                    <h2 className="mb-1">Welcome back, {user.name}!</h2>
                    <p className="text-muted">Here's your cybercrime reporting dashboard</p>
                </Col>
                <Col md={4} className="text-md-end">
                    <Button variant="outline-primary" className="me-2" onClick={() => setShowProfileModal(true)}>
                        Edit Profile
                    </Button>
                    <Button variant="primary" onClick={() => setShowChatbot(!showChatbot)}>
                        <Robot className="me-1" /> AI Assistant
                    </Button>
                </Col>
            </Row>

            {/* Error and Success Alerts */}
            {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')}>
                    {error}
                </Alert>
            )}
            {success && (
                <Alert variant="success" dismissible onClose={() => setSuccess('')}>
                    {success}
                </Alert>
            )}

            {/* Chatbot Modal */}
            <Modal show={showChatbot} onHide={() => setShowChatbot(false)} size="lg" centered>
                <Modal.Header closeButton className="bg-primary text-white">
                    <Modal.Title><Robot className="me-2" /> AI Cyber Assistant</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-0">
                    <FullChatbot userId={user?.user_id || user?.id} userRole={user?.role || 'user'} />
                </Modal.Body>
            </Modal>

            {/* Quick Actions */}
            <Row className="mb-4">
                <Col md={4} className="mb-3">
                    <Card className="h-100 text-center action-card">
                        <Card.Body className="d-flex flex-column">
                            <div className="mb-3">
                                <div className="icon-wrapper bg-primary">
                                    <FileEarmarkText size={24} className="text-white" />
                                </div>
                            </div>
                            <Card.Title>Report New Incident</Card.Title>
                            <Card.Text className="flex-grow-1">
                                Submit a new cybercrime report with evidence and details
                            </Card.Text>
                            <Button variant="primary" onClick={handleReportIncident}>
                                Report Incident
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={4} className="mb-3">
                    <Card className="h-100 text-center action-card">
                        <Card.Body className="d-flex flex-column">
                            <div className="mb-3">
                                <div className="icon-wrapper bg-success">
                                    <ShieldCheck size={24} className="text-white" />
                                </div>
                            </div>
                            <Card.Title>Learn About Cybersecurity</Card.Title>
                            <Card.Text className="flex-grow-1">
                                Explore awareness resources and protect yourself online
                            </Card.Text>
                            <Button variant="outline-success" onClick={handleViewAwareness}>
                                View Awareness Hub
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={4} className="mb-3">
                    <Card className="h-100 text-center action-card">
                        <Card.Body className="d-flex flex-column">
                            <div className="mb-3">
                                <div className="icon-wrapper bg-info">
                                    <Mic size={24} className="text-white" />
                                </div>
                            </div>
                            <Card.Title>Voice Report</Card.Title>
                            <Card.Text className="flex-grow-1">
                                Report incidents using voice in your local language with AI analysis
                            </Card.Text>
                            <Button variant="outline-info" onClick={() => setShowVoiceRecorder(true)}>
                                Start Voice Report
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Statistics Cards */}
            <Row className="mb-5">
                <Col md={3} className="mb-3">
                    <Card className="text-center stat-card">
                        <Card.Body>
                            <Card.Title>Total Reports</Card.Title>
                            <h2 className="text-primary">{stats.total || 0}</h2>
                            <p className="text-muted mb-0">All time</p>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={3} className="mb-3">
                    <Card className="text-center stat-card">
                        <Card.Body>
                            <Card.Title>Pending Review</Card.Title>
                            <h2 className="text-warning">{stats.pending || 0}</h2>
                            <p className="text-muted mb-0">Needs attention</p>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={3} className="mb-3">
                    <Card className="text-center stat-card">
                        <Card.Body>
                            <Card.Title>In Progress</Card.Title>
                            <h2 className="text-info">{stats.inProgress || 0}</h2>
                            <p className="text-muted mb-0">Being investigated</p>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={3} className="mb-3">
                    <Card className="text-center stat-card">
                        <Card.Body>
                            <Card.Title>Resolved</Card.Title>
                            <h2 className="text-success">{stats.resolved || 0}</h2>
                            <p className="text-muted mb-0">Cases closed</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row>
                {/* Recent Incidents */}
                <Col lg={8} className="mb-4">
                    <Card className="h-100">
                        <Card.Header className="d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">Your Recent Incident Reports</h5>
                            <Button variant="outline-primary" size="sm" onClick={handleReportIncident}>
                                + New Report
                            </Button>
                        </Card.Header>
                        <Card.Body>
                            {isLoading ? (
                                <div className="text-center py-4">
                                    <Spinner animation="border" variant="primary" />
                                    <p className="mt-2">Loading your reports...</p>
                                </div>
                            ) : !incidents || incidents.length === 0 ? (
                                <Alert variant="info" className="text-center">
                                    <h6>No reports yet</h6>
                                    <p>Get started by reporting your first cybercrime incident</p>
                                    <Button variant="primary" onClick={handleReportIncident}>
                                        Report Your First Incident
                                    </Button>
                                </Alert>
                            ) : (
                                <div className="table-responsive">
                                    <Table striped hover>
                                        <thead>
                                            <tr>
                                                <th>Case ID</th>
                                                <th>Title</th>
                                                <th>Type</th>
                                                <th>Priority</th>
                                                <th>Status</th>
                                                <th>Date</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {incidents.map(incident => (
                                                <tr key={incident.incident_id || incident.id}>
                                                    <td>#{(incident.incident_id || incident.id || 0).toString().padStart(4, '0')}</td>
                                                    <td className="text-truncate" style={{ maxWidth: '150px' }} title={incident.title}>
                                                        {incident.title}
                                                    </td>
                                                    <td>
                                                        <span className="text-capitalize">{(incident.type || '').replace('_', ' ')}</span>
                                                    </td>
                                                    <td>
                                                        <Badge bg={getUrgencyBadge(incident.priority || 'medium')}>
                                                            {incident.priority || 'medium'}
                                                        </Badge>
                                                    </td>
                                                    <td>
                                                        <Badge bg={getStatusBadge(incident.status || 'pending')}>
                                                            {formatStatus(incident.status || 'pending')}
                                                        </Badge>
                                                    </td>
                                                    <td>{new Date(incident.incident_date || incident.created_at).toLocaleDateString()}</td>
                                                    <td>
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => handleViewDetails(incident.incident_id || incident.id)}
                                                        >
                                                            <Eye size={14} />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                {/* Right Sidebar - Tips and Trends Preview */}
                <Col lg={4}>
                    {/* AI-Powered Safety Tips */}
                    <Card className="mb-4">
                        <Card.Header className="bg-warning text-dark">
                            <h6 className="mb-0"><ExclamationTriangle className="me-2" />AI Safety Tips</h6>
                        </Card.Header>
                        <Card.Body>
                            <p className="text-muted small">Personalized based on your incident history</p>
                            <ul className="list-unstyled">
                                {cyberTips.map((tip, index) => (
                                    <li key={index} className="mb-2">
                                        <Badge bg="light" text="dark" className="me-2">{index + 1}</Badge>
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </Card.Body>
                    </Card>

                    {/* Trends Preview */}
                    <Card>
                        <Card.Header className="bg-info text-white">
                            <h6 className="mb-0"><GraphUp className="me-2" />Trends Preview</h6>
                        </Card.Header>
                        <Card.Body>
                            <div style={{ height: '200px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={trendData}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="Reports"
                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {trendData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <Button
                                variant="outline-info"
                                size="sm"
                                className="mt-2 w-100"
                                onClick={scrollToTrends}
                            >
                                View Full Analysis
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Interactive Data Visualization Section */}
            <Row className="mt-5" ref={trendsSectionRef}>
                <Col>
                    <Card>
                        <Card.Header className="bg-dark text-white">
                            <h5 className="mb-0">Cybercrime Trends in Your Area</h5>
                        </Card.Header>
                        <Card.Body>
                            <Row>
                                <Col md={8}>
                                    <div style={{ height: '300px' }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={trendData}
                                                margin={{
                                                    top: 5,
                                                    right: 30,
                                                    left: 20,
                                                    bottom: 5,
                                                }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="name" />
                                                <YAxis />
                                                <Legend />
                                                <Bar dataKey="Reports" fill="#8884d8" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </Col>
                                <Col md={4}>
                                    <h6>Key Insights</h6>
                                    <ul className="list-unstyled">
                                        <li className="mb-2">
                                            <Badge bg="primary" className="me-2">1</Badge>
                                            Phishing attempts increased by 24% this month
                                        </li>
                                        <li className="mb-2">
                                            <Badge bg="success" className="me-2">2</Badge>
                                            Fraud reports are down 12% from last quarter
                                        </li>
                                        <li className="mb-2">
                                            <Badge bg="warning" className="me-2">3</Badge>
                                            Social engineering attacks target young adults
                                        </li>
                                        <li className="mb-2">
                                            <Badge bg="info" className="me-2">4</Badge>
                                            Malware incidents peak during holiday seasons
                                        </li>
                                    </ul>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* AI Cyber Assistant Section - Below Graph */}
            <Row className="mt-4">
                <Col lg={12}>
                    <FullChatbot userId={user?.user_id || user?.id} userRole={user?.role || 'user'} />
                </Col>
            </Row>

            {/* Profile Update Modal */}
            <Modal show={showProfileModal} onHide={() => setShowProfileModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Update Your Profile</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleProfileUpdate}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Full Name</Form.Label>
                            <Form.Control
                                type="text"
                                defaultValue={profileData.current.name}
                                onChange={(e) => profileData.current.name = e.target.value}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Email Address</Form.Label>
                            <Form.Control
                                type="email"
                                defaultValue={profileData.current.email}
                                onChange={(e) => profileData.current.email = e.target.value}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Phone Number</Form.Label>
                            <Form.Control
                                type="tel"
                                defaultValue={profileData.current.phone}
                                onChange={(e) => profileData.current.phone = e.target.value}
                            />
                        </Form.Group>

                        <h6>Notification Preferences</h6>
                        <Form.Check
                            type="checkbox"
                            label="Email notifications"
                            defaultChecked={profileData.current.preferences.emailNotifications}
                            onChange={(e) => profileData.current.preferences.emailNotifications = e.target.checked}
                            className="mb-2"
                        />

                        <Form.Check
                            type="checkbox"
                            label="SMS notifications"
                            defaultChecked={profileData.current.preferences.smsNotifications}
                            onChange={(e) => profileData.current.preferences.smsNotifications = e.target.checked}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowProfileModal(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit">
                            Save Changes
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Voice Recorder Modal */}
            <Modal show={showVoiceRecorder} onHide={() => setShowVoiceRecorder(false)} size="lg" centered>
                <Modal.Header closeButton className="bg-info text-white">
                    <Modal.Title><Mic className="me-2" /> Voice Incident Report</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <VoiceRecorder onReportSubmit={handleVoiceReportSubmit} />
                </Modal.Body>
            </Modal>

            <style>{`
                .action-card {
                    transition: transform 0.2s;
                }
                .action-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                }
                .icon-wrapper {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                }
                .stat-card {
                    transition: all 0.3s;
                }
                .stat-card:hover {
                    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                }
            `}</style>
        </Container>
    );
};

// Chatbot Component (Enhanced)
const Chatbot = () => {
    const [messages, setMessages] = useState(() => {
        const savedMessages = localStorage.getItem('chatbotMessages');
        return savedMessages ? JSON.parse(savedMessages) : [
            {
                text: "Hello! I'm your Cyber Assistant. I can help you with cybersecurity advice, report guidance, and safety tips. How can I assist you today?",
                sender: 'bot',
                timestamp: new Date().toISOString()
            }
        ];
    });
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [error, setError] = useState('');
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        localStorage.setItem('chatbotMessages', JSON.stringify(messages));
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const simulateTyping = async () => {
        setIsTyping(true);
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
        setIsTyping(false);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim() || isTyping) return;

        const userMessage = {
            text: inputMessage,
            sender: 'user',
            timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setError('');

        inputRef.current?.focus();

        try {
            await simulateTyping();

            // In a real implementation, this would call your backend API
            // For demo purposes, we'll use a simple response logic
            let reply = "";
            const lowerMessage = inputMessage.toLowerCase();

            if (lowerMessage.includes("phishing") || lowerMessage.includes("email")) {
                reply = "For phishing attempts, never click on suspicious links. Report the email to your provider and delete it. I can guide you through the reporting process if you'd like.";
            } else if (lowerMessage.includes("fraud") || lowerMessage.includes("scam")) {
                reply = "If you've encountered fraud, document all evidence including communications and transactions. Contact your bank immediately if financial information was compromised. Would you like to file a report?";
            } else if (lowerMessage.includes("password") || lowerMessage.includes("hack")) {
                reply = "If you suspect your account was hacked, change your passwords immediately and enable two-factor authentication. Check our awareness hub for guides on creating strong passwords.";
            } else if (lowerMessage.includes("report") || lowerMessage.includes("file")) {
                reply = "I can help you file a cybercrime report. You'll need details like the type of incident, when it occurred, and any evidence you have. Would you like to start the reporting process now?";
            } else {
                reply = "I understand you need help with a cybersecurity issue. I can assist with reporting incidents, providing safety advice, or directing you to resources. Could you provide more details about your concern?";
            }

            setMessages(prev => [...prev, {
                text: reply,
                sender: 'bot',
                timestamp: new Date().toISOString()
            }]);
        } catch (error) {
            console.error('Error sending message:', error);
            setError('Failed to get response. Please try again.');

            setMessages(prev => [...prev, {
                text: "I'm experiencing technical difficulties. Please try again or contact support if the problem persists.",
                sender: 'bot',
                timestamp: new Date().toISOString()
            }]);
        }
    };

    const clearChat = () => {
        setMessages([{
            text: "Hello! I'm your Cyber Assistant. How can I help you today?",
            sender: 'bot',
            timestamp: new Date().toISOString()
        }]);
        setError('');
        localStorage.removeItem('chatbotMessages');
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    };

    return (
        <div>
            <div className="p-3 bg-light border-bottom">
                <p className="mb-0 text-muted small">
                    Get immediate guidance on cyber incidents and protection measures.
                    All conversations are private and secure.
                </p>
            </div>

            <div className="chat-messages p-3" style={{ height: '300px', overflowY: 'auto' }}>
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
                    >
                        <div
                            className={`position-relative ${msg.sender === 'user'
                                ? 'bg-primary text-white'
                                : 'bg-light border'
                                } rounded p-3`}
                            style={{ maxWidth: '85%' }}
                        >
                            <div className="message-text">{msg.text}</div>
                            <div className={`small mt-1 ${msg.sender === 'user' ? 'text-white-50' : 'text-muted'}`}>
                                <Clock size={12} className="me-1" />
                                {formatTime(msg.timestamp)}
                            </div>

                            <div
                                className={`position-absolute top-0 ${msg.sender === 'user' ? 'end-0' : 'start-0'} translate-middle`}
                                style={{
                                    width: '12px',
                                    height: '12px',
                                    backgroundColor: msg.sender === 'user' ? '#0d6efd' : '#e9ecef',
                                    border: '1px solid ',
                                    transform: msg.sender === 'user'
                                        ? 'translate(50%, -50%) rotate(45deg)'
                                        : 'translate(-50%, -50%) rotate(45deg)',
                                    zIndex: 1
                                }}
                            />
                        </div>
                    </div>
                ))}

                {isTyping && (
                    <div className="d-flex mb-3 justify-content-start">
                        <div className="bg-light border rounded p-3">
                            <div className="typing-indicator">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {error && (
                <Alert variant="warning" className="m-3 mb-0 py-2 small">
                    {error}
                </Alert>
            )}

            <div className="p-3 border-top">
                <Form onSubmit={handleSendMessage}>
                    <InputGroup>
                        <Form.Control
                            ref={inputRef}
                            type="text"
                            placeholder="Ask about cybersecurity, threats, or protection..."
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            disabled={isTyping}
                        />
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={!inputMessage.trim() || isTyping}
                        >
                            <Send />
                        </Button>
                    </InputGroup>
                    <div className="d-flex justify-content-between mt-2">
                        <div className="text-muted small">
                            Press Enter to send
                        </div>
                        <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={clearChat}
                            title="Clear conversation"
                        >
                            <Trash size={12} /> Clear Chat
                        </Button>
                    </div>
                </Form>
            </div>

            <style>{`
                .typing-indicator {
                    display: flex;
                    align-items: center;
                    height: 20px;
                }

                .typing-indicator span {
                    height: 8px;
                    width: 8px;
                    background-color: #6c757d;
                    border-radius: 50%;
                    display: inline-block;
                    margin: 0 2px;
                    animation: typing 1.4s infinite both;
                }

                .typing-indicator span:nth-child(2) {
                    animation-delay: 0.2s;
                }

                .typing-indicator span:nth-child(3) {
                    animation-delay: 0.4s;
                }

                @keyframes typing {
                    0%, 60%, 100% {
                        transform: translateY(0);
                    }
                    30% {
                        transform: translateY(-5px);
                    }
                }
            `}</style>
        </div>
    );
};

export default Dashboard;
