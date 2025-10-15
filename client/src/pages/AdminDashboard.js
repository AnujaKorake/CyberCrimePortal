import React, { useState, useEffect } from 'react';
import { Container, Alert } from 'react-bootstrap'; // Only importing what is used

const AdminDashboard = ({ user }) => {
  const [incidents, setIncidents] = useState([]);
  const [filteredIncidents, setFilteredIncidents] = useState([]);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    urgency: 'all',
    fraudRisk: 'all'
  });

  useEffect(() => {
    if (user && user.user_type === 'admin') {
      fetchIncidents();
      fetchStats();
    }
  }, [user]);

  useEffect(() => {
    filterIncidents();
  }, [incidents, filters]); // ✅ No missing dependency

  const fetchIncidents = async () => {
    try {
      const mockData = [
        {
          id: 1,
          title: 'Phishing Email Attempt',
          type: 'phishing',
          status: 'submitted',
          urgency: 'high',
          ai_analysis: JSON.stringify({
            fraudRisk: 'medium',
            fraudConfidence: 0.65,
            isPotentialFraud: false
          }),
          user: { name: 'John Doe', email: 'john@example.com' },
          created_at: '2023-09-02T10:30:00Z'
        },
        {
          id: 2,
          title: 'Urgent Money Transfer Request',
          type: 'fraud',
          status: 'submitted',
          urgency: 'critical',
          ai_analysis: JSON.stringify({
            fraudRisk: 'high',
            fraudConfidence: 0.89,
            isPotentialFraud: true
          }),
          user: { name: 'Jane Smith', email: 'jane@example.com' },
          created_at: '2023-08-28T14:45:00Z'
        }
      ];
      setIncidents(mockData);
    } catch (error) {
      console.error('Error fetching incidents:', error);
    }
  };

  const fetchStats = async () => {
    const mockStats = {
      total: 156,
      pending: 23,
      inProgress: 45,
      resolved: 88,
      highRisk: 12,
      fraudCases: 8
    };
    setStats(mockStats);
  };

  const filterIncidents = () => {
    let filtered = incidents;

    if (filters.status !== 'all') {
      filtered = filtered.filter(incident => incident.status === filters.status);
    }

    if (filters.type !== 'all') {
      filtered = filtered.filter(incident => incident.type === filters.type);
    }

    if (filters.urgency !== 'all') {
      filtered = filtered.filter(incident => incident.urgency === filters.urgency);
    }

    if (filters.fraudRisk !== 'all') {
      filtered = filtered.filter(incident => {
        const analysis = JSON.parse(incident.ai_analysis || '{}');
        return analysis.fraudRisk === filters.fraudRisk;
      });
    }

    setFilteredIncidents(filtered);
  };

  if (!user || user.user_type !== 'admin') {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="text-center">
          <h2>Access Denied</h2>
          <p>You must be an administrator to access this page.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {/* Your actual admin dashboard UI goes here */}
      {/* Currently it's empty, so nothing renders */}
    </Container>
  );
};

// These functions are not used anywhere. Remove if unused
// const getFraudRiskBadge = () => {}
// const handleFilterChange = () => {}
// const updateIncidentStatus = () => {}
// const viewIncidentDetails = () => {}
// const getStatusBadge = () => {}
// const getUrgencyBadge = () => {}

export default AdminDashboard;
