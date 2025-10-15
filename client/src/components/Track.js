import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Row, Col, Card, Table, Badge, Spinner, Alert, Button,
  Form, InputGroup, Pagination, Nav
} from 'react-bootstrap';
import {
  Eye, Clock, CheckCircle, ExclamationCircle, ArrowLeft, Plus,
  Search, ArrowClockwise, Grid3x3Gap, List
} from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';

const Track = ({ user }) => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'dashboard'
  const navigate = useNavigate();

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const userId = user.user_id || user.id;
      if (!userId) {
        throw new Error('User ID not found. Please log in again.');
      }

      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';
      console.log(`Fetching reports for user ${userId} from ${API_BASE_URL}/reports/user/${userId}`);
      
      const response = await fetch(`${API_BASE_URL}/reports/user/${userId}`, {
        headers: {
          'Authorization': `Token ${user.token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        if (response.status === 401) {
          setError('Your session has expired. Please log in again.');
        } else if (response.status === 404) {
          // No reports found - this is OK
          setReports([]);
          return;
        } else {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Failed to fetch reports: ${response.status}`);
        }
        return;
      }

      const data = await response.json();
      console.log('Reports data received:', data);
      
      if (data.success) {
        setReports(data.reports || []);
      } else {
        setError(data.error || 'Failed to load reports');
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError(err.message || 'Failed to load reports. Please try again later.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  const filterReports = useCallback(() => {
    let filtered = reports.filter(report => {
      const matchesSearch = searchTerm === '' ||
        report.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (report.case_id && report.case_id.toString().includes(searchTerm)) ||
        report.type?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' ||
        report.status?.toLowerCase() === statusFilter.toLowerCase();

      const matchesPriority = priorityFilter === 'all' ||
        report.priority?.toLowerCase() === priorityFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesPriority;
    });
    setFilteredReports(filtered);
    setCurrentPage(1);
  }, [reports, searchTerm, statusFilter, priorityFilter]);

  useEffect(() => {
    if (user?.user_id) {
      fetchReports();
    } else {
      setError('User not found. Please log in again.');
      setLoading(false);
    }
  }, [user, fetchReports]);

  useEffect(() => {
    filterReports();
  }, [filterReports]);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
      case 'completed':
        return <Badge bg="success"><CheckCircle className="me-1" />Resolved</Badge>;
      case 'in-progress':
        return <Badge bg="warning" text="dark"><Clock className="me-1" />In Progress</Badge>;
      case 'pending':
        return <Badge bg="secondary"><Clock className="me-1" />Pending</Badge>;
      case 'rejected':
        return <Badge bg="danger"><ExclamationCircle className="me-1" />Rejected</Badge>;
      default:
        return <Badge bg="secondary">{status || 'Unknown'}</Badge>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return <Badge bg="danger">High</Badge>;
      case 'medium':
        return <Badge bg="warning" text="dark">Medium</Badge>;
      case 'low':
        return <Badge bg="info">Low</Badge>;
      default:
        return <Badge bg="secondary">{priority || 'Unknown'}</Badge>;
    }
  };

  const handleRowClick = (reportId) => {
    navigate(`/report/${reportId}`);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchReports();
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredReports.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Dashboard statistics
  const dashboardStats = {
    totalReports: reports.length,
    pending: reports.filter(r => r.status?.toLowerCase() === 'pending').length,
    inProgress: reports.filter(r => r.status?.toLowerCase() === 'in-progress').length,
    resolved: reports.filter(r => r.status?.toLowerCase() === 'resolved' || r.status?.toLowerCase() === 'completed').length,
    rejected: reports.filter(r => r.status?.toLowerCase() === 'rejected').length,
    highPriority: reports.filter(r => r.priority?.toLowerCase() === 'high').length,
  };

  if (loading && !refreshing) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status" variant="primary" className="mb-3" />
        <h5>Loading your reports...</h5>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="justify-content-center">
        <Col md={12} lg={10}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-gradient text-white" style={{ background: 'linear-gradient(90deg,#0dcaf0,#6610f2)' }}>
              <div className="d-flex justify-content-between align-items-center">
                <h4 className="mb-0 d-flex align-items-center">
                  <Eye className="me-2" size={24} />
                  Track Your Reports
                </h4>
                <div>
                  <Button variant="outline-light" size="sm" className="me-2" onClick={() => navigate('/dashboard')}>
                    <ArrowLeft className="me-1" /> Dashboard
                  </Button>
                  <Button variant="light" size="sm" onClick={() => navigate('/report')}>
                    <Plus className="me-1" /> New Report
                  </Button>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

              {/* View Mode Toggle */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Nav variant="pills" defaultActiveKey="table">
                  <Nav.Item>
                    <Nav.Link
                      eventKey="table"
                      onClick={() => setViewMode('table')}
                      className={viewMode === 'table' ? 'active' : ''}
                    >
                      <List className="me-1" /> Table View
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link
                      eventKey="dashboard"
                      onClick={() => setViewMode('dashboard')}
                      className={viewMode === 'dashboard' ? 'active' : ''}
                    >
                      <Grid3x3Gap className="me-1" /> Dashboard View
                    </Nav.Link>
                  </Nav.Item>
                </Nav>

                <Button variant="outline-primary" size="sm" onClick={handleRefresh} disabled={refreshing}>
                  <ArrowClockwise className={`me-1 ${refreshing ? 'spinning' : ''}`} />
                  Refresh
                </Button>
              </div>

              {/* Filters and Search */}
              <Row className="mb-3">
                <Col md={6}>
                  <InputGroup>
                    <InputGroup.Text>
                      <Search />
                    </InputGroup.Text>
                    <Form.Control
                      placeholder="Search reports..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={3}>
                  <Form.Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </Form.Select>
                </Col>
                <Col md={3}>
                  <Form.Select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                  >
                    <option value="all">All Priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </Form.Select>
                </Col>
              </Row>

              {/* Dashboard View */}
              {viewMode === 'dashboard' && (
                <Row className="mb-4">
                  <Col md={3} className="mb-3">
                    <Card className="text-center bg-primary bg-opacity-10 border-primary">
                      <Card.Body>
                        <h5 className="card-title">Total Reports</h5>
                        <h3 className="text-primary">{dashboardStats.totalReports}</h3>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Card className="text-center bg-warning bg-opacity-10 border-warning">
                      <Card.Body>
                        <h5 className="card-title">Pending</h5>
                        <h3 className="text-warning">{dashboardStats.pending}</h3>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Card className="text-center bg-success bg-opacity-10 border-success">
                      <Card.Body>
                        <h5 className="card-title">Resolved</h5>
                        <h3 className="text-success">{dashboardStats.resolved}</h3>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3} className="mb-3">
                    <Card className="text-center bg-danger bg-opacity-10 border-danger">
                      <Card.Body>
                        <h5 className="card-title">High Priority</h5>
                        <h3 className="text-danger">{dashboardStats.highPriority}</h3>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              )}

              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-muted">
                  Showing {filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''}
                  {searchTerm && ` matching "${searchTerm}"`}
                </span>
              </div>

              {filteredReports.length === 0 ? (
                <div className="text-center py-4">
                  <img
                    src="https://img.icons8.com/ios/100/000000/folder-invoices.png"
                    alt="No reports"
                    className="mb-3"
                    style={{ opacity: 0.5 }}
                  />
                  <h5>No reports found!</h5>
                  <p className="text-muted">
                    {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                      ? 'Try adjusting your search or filters.'
                      : 'Start by reporting a security incident.'
                    }
                  </p>
                  <Button variant="primary" onClick={() => navigate('/report')}>
                    Report an Incident
                  </Button>
                </div>
              ) : (
                <>
                  <div className="table-responsive">
                    <Table hover className="align-middle">
                      <thead className="table-dark">
                        <tr>
                          <th>Case ID</th>
                          <th>Title</th>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Priority</th>
                          <th>Status</th>
                          {viewMode === 'dashboard' && <th>Actions</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems.map((report) => (
                          <tr
                            key={report.report_id}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleRowClick(report.report_id)}
                            className="table-hover"
                          >
                            <td className="fw-bold">{report.case_id || `#${report.report_id}`}</td>
                            <td>{report.title || 'Untitled Report'}</td>
                            <td>{report.incident_date ? new Date(report.incident_date).toLocaleDateString() : 'N/A'}</td>
                            <td>{report.type || 'N/A'}</td>
                            <td>{getPriorityBadge(report.priority)}</td>
                            <td>{getStatusBadge(report.status)}</td>
                            {viewMode === 'dashboard' && (
                              <td onClick={(e) => e.stopPropagation()}>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() => handleRowClick(report.report_id)}
                                >
                                  <Eye size={16} /> View
                                </Button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="d-flex justify-content-center mt-3">
                      <Pagination>
                        <Pagination.Prev
                          onClick={() => paginate(Math.max(1, currentPage - 1))}
                          disabled={currentPage === 1}
                        />
                        {[...Array(totalPages)].map((_, index) => (
                          <Pagination.Item
                            key={index + 1}
                            active={index + 1 === currentPage}
                            onClick={() => paginate(index + 1)}
                          >
                            {index + 1}
                          </Pagination.Item>
                        ))}
                        <Pagination.Next
                          onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                          disabled={currentPage === totalPages}
                        />
                      </Pagination>
                    </div>
                  )}
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Track;