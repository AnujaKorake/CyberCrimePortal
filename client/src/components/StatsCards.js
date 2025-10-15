import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Spinner } from 'react-bootstrap';
import { FileText, Clock, CheckCircle, Users } from 'react-bootstrap-icons';

const StatsCard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

        const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
          headers: {
            'Authorization': `Token ${user.token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch statistics');
        }

        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchStats();
    }
  }, [user]);

  const statCards = [
    {
      title: 'Total Reports',
      value: stats?.totalReports || 0,
      icon: <FileText size={24} />,
      color: 'primary',
      bg: 'bg-primary'
    },
    {
      title: 'Pending Review',
      value: stats?.pendingReview || 0,
      icon: <Clock size={24} />,
      color: 'warning',
      bg: 'bg-warning'
    },
    {
      title: 'Resolved Cases',
      value: stats?.resolvedCases || 0,
      icon: <CheckCircle size={24} />,
      color: 'success',
      bg: 'bg-success'
    },
    {
      title: 'Registered Users',
      value: stats?.registeredUsers || 0,
      icon: <Users size={24} />,
      color: 'info',
      bg: 'bg-info'
    }
  ];

  if (loading) {
    return (
      <Row className="mb-4">
        {statCards.map((card, index) => (
          <Col md={3} key={index} className="mb-3">
            <Card className="text-center h-100">
              <Card.Body className="d-flex align-items-center justify-content-center">
                <Spinner animation="border" size="sm" />
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    );
  }

  if (error) {
    return (
      <Row className="mb-4">
        <Col md={12}>
          <Card className="text-center border-danger">
            <Card.Body>
              <p className="text-danger mb-0">Error loading statistics: {error}</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  }

  return (
    <Row className="mb-4">
      {statCards.map((card, index) => (
        <Col md={3} key={index} className="mb-3">
          <Card className={`text-center h-100 border-${card.color} shadow-sm`}>
            <Card.Body>
              <div className={`${card.bg} text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3`}
                style={{ width: '50px', height: '50px' }}>
                {card.icon}
              </div>
              <h3 className="fw-bold text-dark">{card.value}</h3>
              <p className="text-muted mb-0">{card.title}</p>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default StatsCard;