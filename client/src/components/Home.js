import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { ExclamationTriangle, Mortarboard, Bell, ShieldCheck, GraphUp, People } from 'react-bootstrap-icons';

const Home = ({ user }) => {
  const navigate = useNavigate();

  // If user is already logged in, redirect to dashboard - but only once
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]); // Only run when user changes

  // Don't render anything if user is logged in (will redirect)
  if (user) {
    return null;
  }

  const features = [
    {
      icon: <ExclamationTriangle size={40} />,
      title: "Incident Reporting",
      description: "Report cybercrime incidents with our secure, user-friendly system",
      gradient: "bg-danger",
      items: ["Phishing attempts", "Online fraud", "Identity theft", "Cyber harassment", "Malware infections"],
      buttonText: "Report Now",
      action: () => navigate('/login') // Redirect to login first
    },
    {
      icon: <Mortarboard size={40} />,
      title: "Awareness Training",
      description: "Enhance your cybersecurity knowledge with interactive courses",
      gradient: "bg-success",
      items: ["Interactive courses", "Latest threat updates", "Security best practices", "Phishing simulations", "Weekly security tips"],
      buttonText: "Learn More",
      action: () => navigate('/login') // Redirect to login first
    },
    {
      icon: <Bell size={40} />,
      title: "Threat Alerts",
      description: "Stay informed about current cybersecurity threats and vulnerabilities",
      gradient: "bg-warning",
      items: ["Real-time alerts", "Vulnerability reports", "Security advisories", "Patch announcements", "Threat intelligence"],
      buttonText: "View Alerts",
      action: () => navigate('/login') // Redirect to login first
    }
  ];

  const stats = [
    { icon: <ShieldCheck size={30} />, number: "10K+", label: "Incidents Reported" },
    { icon: <GraphUp size={30} />, number: "95%", label: "Resolution Rate" },
    { icon: <People size={30} />, number: "50K+", label: "Users Protected" }
  ];

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="justify-content-center text-center">
            <Col lg={8} className="slide-up">
              <h1 className="display-3 fw-bold mb-4">CyberGuard Portal</h1>
              <p className="lead mb-4 fs-4">
                Your trusted platform for reporting cybercrimes, tracking complaints, and staying protected from online threats
              </p>
              <div className="d-flex gap-3 justify-content-center flex-wrap">
                <Button
                  variant="warning"
                  size="lg"
                  onClick={() => navigate('/register')}
                  className="pulse"
                >
                  Get Started
                </Button>
                <Button
                  variant="outline-light"
                  size="lg"
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Stats Section */}
      <section className="py-5 bg-light">
        <Container>
          <Row className="text-center">
            {stats.map((stat, index) => (
              <Col md={4} key={index} className="mb-4">
                <div className="stat-card p-4 rounded-3">
                  <div className="text-primary mb-3">{stat.icon}</div>
                  <h3 className="fw-bold gradient-text">{stat.number}</h3>
                  <p className="text-muted mb-0">{stat.label}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <Container className="py-5">
        <Row className="justify-content-center mb-5">
          <Col lg={8} className="text-center">
            <h2 className="display-5 fw-bold mb-3">How CyberGuard Protects You</h2>
            <p className="lead text-muted">
              Comprehensive cybersecurity solutions designed for everyone
            </p>
          </Col>
        </Row>

        <Row>
          {features.map((feature, index) => (
            <Col md={4} className="mb-4" key={index}>
              <Card className="h-100 feature-card">
                <Card.Header className={`text-white text-center ${feature.gradient}`}>
                  <div className="mb-3">{feature.icon}</div>
                  <h5>{feature.title}</h5>
                </Card.Header>
                <Card.Body className="d-flex flex-column">
                  <Card.Text className="flex-grow-1">{feature.description}</Card.Text>
                  <ul className="list-unstyled mb-3">
                    {feature.items.map((item, i) => (
                      <li key={i} className="mb-2">✓ {item}</li>
                    ))}
                  </ul>
                </Card.Body>
                <Card.Footer className="text-center border-0 bg-transparent">
                  <Button
                    variant="outline-primary"
                    onClick={feature.action}
                    className="w-100"
                  >
                    {feature.buttonText}
                  </Button>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* CTA Section */}
      <section className="py-5 bg-dark text-white">
        <Container>
          <Row className="justify-content-center text-center">
            <Col lg={8}>
              <h2 className="display-6 fw-bold mb-4">Ready to Secure Your Digital Life?</h2>
              <p className="lead mb-4">
                Join thousands of users who trust CyberGuard to protect them from cyber threats
              </p>
              <div className="d-flex gap-3 justify-content-center flex-wrap">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/register')}
                  className="pulse"
                >
                  Create Account
                </Button>
                <Button
                  variant="outline-light"
                  size="lg"
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default Home;
