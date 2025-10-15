import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Form, Dropdown, Modal } from 'react-bootstrap';
import { Eye, Search, Filter, SortDown, Person, GeoAlt, Clock, Telephone } from 'react-bootstrap-icons';

const ComplaintManagement = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [note, setNote] = useState('');

  // Fetch complaints from backend API
  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      // This would be replaced with your actual API endpoint
      const response = await fetch('/api/complaints');
      if (!response.ok) {
        throw new Error('Failed to fetch complaints');
      }
      const data = await response.json();
      setComplaints(data);
      setFilteredComplaints(data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      // In a real application, you might want to show an error message to the user
    }
  };

  // Filter complaints based on search and filters
  useEffect(() => {
    let result = complaints;

    if (searchTerm) {
      result = result.filter(
        (c) =>
          (c.name && c.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (c.location && c.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((c) => c.status && c.status.toLowerCase() === statusFilter.toLowerCase());
    }

    if (typeFilter !== 'all') {
      result = result.filter((c) => c.type && c.type.toLowerCase() === typeFilter.toLowerCase());
    }

    setFilteredComplaints(result);
  }, [searchTerm, statusFilter, typeFilter, complaints]);

  const handleViewDetails = (complaint) => {
    setSelectedComplaint(complaint);
    setNote(complaint.note || '');
    setShowDetailModal(true);
  };

  const handleStatusChange = async (complaintId, newStatus) => {
    try {
      const response = await fetch(`/api/complaints/${complaintId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setComplaints((prev) =>
        prev.map((c) => (c.id === complaintId ? { ...c, status: newStatus } : c))
      );
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDepartmentChange = async (complaintId, newDepartment) => {
    try {
      const response = await fetch(`/api/complaints/${complaintId}/department`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ department: newDepartment }),
      });

      if (!response.ok) {
        throw new Error('Failed to update department');
      }

      setComplaints((prev) =>
        prev.map((c) => (c.id === complaintId ? { ...c, department: newDepartment } : c))
      );
    } catch (error) {
      console.error('Error updating department:', error);
    }
  };

  const handleSaveNote = async () => {
    if (!selectedComplaint) return;

    try {
      const response = await fetch(`/api/complaints/${selectedComplaint.id}/note`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      });

      if (!response.ok) {
        throw new Error('Failed to save note');
      }

      setComplaints((prev) =>
        prev.map((c) => (c.id === selectedComplaint.id ? { ...c, note } : c))
      );
      setShowDetailModal(false);
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const getStatusVariant = (status) => {
    if (!status) return 'secondary';

    switch (status.toLowerCase()) {
      case 'pending':
        return 'warning';
      case 'in-progress':
        return 'info';
      case 'resolved':
        return 'success';
      default:
        return 'secondary';
    }
  };

  const getPriorityVariant = (priority) => {
    if (!priority) return 'secondary';

    switch (priority.toLowerCase()) {
      case 'critical':
        return 'danger';
      case 'high':
        return 'warning';
      case 'medium':
        return 'primary';
      case 'low':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getTypeLabel = (type) => {
    if (!type) return 'Unknown';

    switch (type.toLowerCase()) {
      case 'theft':
        return 'Theft';
      case 'fraud':
        return 'Fraud';
      case 'harassment':
        return 'Harassment';
      case 'agriculture':
        return 'Agriculture';
      case 'infrastructure':
        return 'Infrastructure';
      default:
        return type;
    }
  };

  const formatStatusText = (status) => {
    if (!status) return '';
    return status.replace('-', ' ');
  };

  const departments = ['Local Police', 'Cyber Crime', 'Agriculture', 'Public Works', 'Women Cell'];

  return (
    <Container className="py-4">
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Complaint Management</h5>
          <div className="d-flex gap-2">
            <div className="position-relative">
              <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
              <Form.Control
                type="text"
                placeholder="Search complaints..."
                className="ps-5"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" id="status-filter">
                <Filter className="me-2" />
                Status
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setStatusFilter('all')}>All Status</Dropdown.Item>
                <Dropdown.Item onClick={() => setStatusFilter('pending')}>Pending</Dropdown.Item>
                <Dropdown.Item onClick={() => setStatusFilter('in-progress')}>In Progress</Dropdown.Item>
                <Dropdown.Item onClick={() => setStatusFilter('resolved')}>Resolved</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" id="type-filter">
                <SortDown className="me-2" />
                Type
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setTypeFilter('all')}>All Types</Dropdown.Item>
                <Dropdown.Item onClick={() => setTypeFilter('theft')}>Theft</Dropdown.Item>
                <Dropdown.Item onClick={() => setTypeFilter('fraud')}>Fraud</Dropdown.Item>
                <Dropdown.Item onClick={() => setTypeFilter('harassment')}>Harassment</Dropdown.Item>
                <Dropdown.Item onClick={() => setTypeFilter('agriculture')}>Agriculture</Dropdown.Item>
                <Dropdown.Item onClick={() => setTypeFilter('infrastructure')}>Infrastructure</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          <Table responsive hover className="mb-0">
            <thead className="bg-light">
              <tr>
                <th>ID</th>
                <th>Complainant</th>
                <th>Type</th>
                <th>Location</th>
                <th>Priority</th>
                <th>AI Score</th>
                <th>Department</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.length > 0 ? (
                filteredComplaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>#{complaint.id}</td>
                    <td>
                      <div>
                        <div className="fw-semibold">{complaint.name || 'Unknown'}</div>
                        <small className="text-muted">
                          <Telephone size={12} className="me-1" />
                          {complaint.contact || 'No contact'}
                        </small>
                      </div>
                    </td>
                    <td>
                      <Badge bg="secondary" className="text-capitalize">
                        {getTypeLabel(complaint.type)}
                      </Badge>
                    </td>
                    <td>
                      <small>
                        <GeoAlt size={12} className="me-1" />
                        {complaint.location || 'Unknown location'}
                      </small>
                    </td>
                    <td>
                      <Badge bg={getPriorityVariant(complaint.priority)} className="text-capitalize">
                        {complaint.priority || 'unknown'}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="progress flex-grow-1 me-2" style={{ height: '6px', width: '50px' }}>
                          <div
                            className={`progress-bar ${complaint.aiScore > 80 ? 'bg-danger' : complaint.aiScore > 60 ? 'bg-warning' : 'bg-info'
                              }`}
                            role="progressbar"
                            style={{ width: `${complaint.aiScore || 0}%` }}
                          ></div>
                        </div>
                        <small>{complaint.aiScore || 0}%</small>
                      </div>
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="outline-secondary" size="sm" className="py-0">
                          {complaint.department || 'Unassigned'}
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          {departments.map((dept) => (
                            <Dropdown.Item key={dept} onClick={() => handleDepartmentChange(complaint.id, dept)}>
                              {dept}
                            </Dropdown.Item>
                          ))}
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant={getStatusVariant(complaint.status)} size="sm" className="py-0">
                          {formatStatusText(complaint.status)}
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => handleStatusChange(complaint.id, 'pending')}>
                            Pending
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => handleStatusChange(complaint.id, 'in-progress')}>
                            In Progress
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => handleStatusChange(complaint.id, 'resolved')}>
                            Resolved
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                    <td>
                      <small>
                        <Clock size={12} className="me-1" />
                        {complaint.date || 'Unknown date'}
                      </small>
                    </td>
                    <td>
                      <Button variant="outline-primary" size="sm" onClick={() => handleViewDetails(complaint)}>
                        <Eye size={16} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="text-center py-4">
                    <p className="text-muted">No complaints found matching your criteria</p>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Complaint Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Complaint Details #{selectedComplaint?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedComplaint && (
            <Row>
              <Col md={6}>
                <div className="mb-3">
                  <h6>Complainant Information</h6>
                  <div className="d-flex align-items-center mb-2">
                    <Person className="me-2 text-muted" />
                    <span>{selectedComplaint.name || 'Unknown'}</span>
                  </div>
                  <div className="d-flex align-items-center mb-2">
                    <Telephone className="me-2 text-muted" />
                    <span>{selectedComplaint.contact || 'No contact'}</span>
                  </div>
                  <div className="d-flex align-items-center">
                    <GeoAlt className="me-2 text-muted" />
                    <span>{selectedComplaint.location || 'Unknown location'}</span>
                  </div>
                </div>
              </Col>
              <Col md={6}>
                <div className="mb-3">
                  <h6>Complaint Details</h6>
                  <div className="mb-2">
                    <strong>Type:</strong>{' '}
                    <Badge bg="secondary" className="text-capitalize">
                      {getTypeLabel(selectedComplaint.type)}
                    </Badge>
                  </div>
                  <div className="mb-2">
                    <strong>Priority:</strong>{' '}
                    <Badge bg={getPriorityVariant(selectedComplaint.priority)}>
                      {selectedComplaint.priority || 'unknown'}
                    </Badge>
                  </div>
                  <div className="mb-2">
                    <strong>AI Risk Score:</strong>{' '}
                    <Badge
                      bg={
                        selectedComplaint.aiScore > 80
                          ? 'danger'
                          : selectedComplaint.aiScore > 60
                            ? 'warning'
                            : 'info'
                      }
                    >
                      {selectedComplaint.aiScore || 0}%
                    </Badge>
                  </div>
                  <div className="mb-2">
                    <strong>Date:</strong> {selectedComplaint.date || 'Unknown date'}
                  </div>
                </div>
              </Col>
              <Col md={12}>
                <h6>Description</h6>
                <p className="text-muted">{selectedComplaint.description || 'No description provided'}</p>
              </Col>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Add Note</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Add internal notes about this complaint..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Form.Group>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSaveNote}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ComplaintManagement;