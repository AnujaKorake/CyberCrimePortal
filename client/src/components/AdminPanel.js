import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Container, Row, Col, Card, Table, Button, Form, Nav, Navbar,
  Badge, Modal, Spinner, InputGroup, FormControl, Pagination, Alert
} from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';
const AUTH_TOKEN_KEY = 'adminToken';
const USER_KEY = 'adminUser';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) cfg.headers.Authorization = `Token ${token}`;
  return cfg;
});

const StatsCard = ({ title, value, small }) => (
  <Card className="text-center h-100">
    <Card.Body>
      <Card.Title className="text-muted small">{title}</Card.Title>
      <h3 className="mb-0">{value}</h3>
      {small && <div className="text-muted small mt-2">{small}</div>}
    </Card.Body>
  </Card>
);

const LoadingCenter = ({ message = 'Loading...' }) => (
  <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '40vh' }}>
    <div className="text-center">
      <Spinner animation="border" role="status" />
      <div className="mt-2 text-muted">{message}</div>
    </div>
  </Container>
);

const AssignModal = ({ show, onHide, complaint, departments = [], onAssign }) => {
  const [deptId, setDeptId] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (show && complaint) {
      setDeptId(complaint.dept_id || '');
      setNotes('');
      setError('');
      setIsSubmitting(false);
    }
  }, [show, complaint]);

  const handleAssign = async () => {
    if (!deptId) {
      setError('Please select a department to assign.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await onAssign(deptId, notes);
      onHide();
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Failed to assign complaint');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Assign Complaint {complaint ? `#${complaint.report_id}` : ''}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}

        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select value={deptId} onChange={(e) => setDeptId(e.target.value)}>
              <option value="">-- Select Department --</option>
              {departments.map(d => (
                <option key={d.dept_id} value={d.dept_id}>{d.name}</option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Notes (optional)</Form.Label>
            <Form.Control as="textarea" rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>Cancel</Button>
        <Button variant="primary" onClick={handleAssign} disabled={isSubmitting}>
          {isSubmitting ? <><Spinner animation="border" size="sm" className="me-2" />Assigning...</> : 'Assign'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

const ConfirmModal = ({ show, onHide, title, message, onConfirm, confirmLabel = 'Confirm', variant = 'danger' }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm();
      onHide();
    } catch (err) {
      // Error handled by parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>Cancel</Button>
        <Button variant={variant} onClick={handleConfirm} disabled={isSubmitting}>
          {isSubmitting ? <Spinner animation="border" size="sm" /> : confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

const AdminPanel = () => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [errorMsg, setErrorMsg] = useState('');

  const [filters, setFilters] = useState({ status: '', type: '', priority: '' });
  const [searchQ, setSearchQ] = useState('');
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [totalComplaints, setTotalComplaints] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const navigate = useNavigate();

  const requireAuth = () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      navigate('/admin/login');
      return false;
    }
    return true;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    navigate('/admin/login');
  };

  const fetchSafe = async (fn) => {
    try {
      const res = await fn();
      return res;
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        logout();
        throw new Error('Unauthorized. Redirecting to login.');
      }
      const msg = err?.response?.data?.error || err.message || 'Network error';
      throw new Error(msg);
    }
  };

  const loadStats = useCallback(async () => {
    try {
      const response = await fetchSafe(() => api.get('/admin/stats'));
      setStats(response.data);
    } catch (err) {
      console.error('Error loading stats:', err);
      setErrorMsg(err.message || 'Failed to load statistics');
    }
  }, []);

  const loadComplaints = useCallback(async () => {
    try {
      const params = { page, per_page: perPage, ...filters };
      if (searchQ) params.search = searchQ;

      const response = await fetchSafe(() => api.get('/admin/complaints', { params }));
      setComplaints(response.data.complaints || []);
      setTotalComplaints(response.data.total || 0);
    } catch (err) {
      console.error("Error loading complaints:", err);
      setErrorMsg("Failed to load complaints");
    }
  }, [filters, page, perPage, searchQ]);

  const loadUsers = useCallback(async () => {
    try {
      const response = await fetchSafe(() => api.get('/admin/users'));
      setUsers(response.data.users || []);
      setTotalUsers(response.data.total || 0);
    } catch (err) {
      console.error("Error loading users:", err);
      setErrorMsg("Failed to load users");
    }
  }, []);

  const loadActivities = useCallback(async () => {
    try {
      const response = await fetchSafe(() => api.get('/admin/activities'));
      setActivities(response.data.activities || []);
    } catch (err) {
      console.error("Error loading activities:", err);
      setErrorMsg("Failed to load activities");
    }
  }, []);

  const loadDepartments = useCallback(async () => {
    try {
      const response = await fetchSafe(() => api.get('/admin/departments'));
      setDepartments(response.data.departments || []);
    } catch (err) {
      console.error("Error loading departments:", err);
      setErrorMsg("Failed to load departments");
    }
  }, []);

  const refreshAll = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setErrorMsg('');
    try {
      await Promise.allSettled([
        loadUsers(),
        loadComplaints(),
        loadDepartments(),
        loadActivities(),
        loadStats()
      ]);
    } catch (err) {
      console.error('Refresh error', err);
      setErrorMsg(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [loadStats, loadComplaints, loadDepartments, loadUsers, loadActivities]);

  useEffect(() => {
    if (!user) {
      navigate('/admin/login');
      return;
    }
    refreshAll();
  }, [user, refreshAll, navigate]);

  useEffect(() => {
    if (!requireAuth()) return;
    setLoading(true);
    loadComplaints().catch(err => {
      setErrorMsg(err.message);
    }).finally(() => setLoading(false));
  }, [page, filters, searchQ, loadComplaints]);

  const handleStatusChange = async (complaintId, newStatus) => {
    try {
      await fetchSafe(() => api.put(`/admin/complaints/${complaintId}/status`, { status: newStatus }));
      setComplaints(prev => prev.map(c =>
        c.report_id === complaintId ? { ...c, status: newStatus } : c
      ));
      setErrorMsg(`Complaint #${complaintId} status updated to ${newStatus}`);
    } catch (err) {
      console.error('Status update failed', err);
      setErrorMsg(err.message || 'Failed to update status');
    }
  };

  const handleAssign = async (departmentId, notes) => {
    if (!selectedComplaint) throw new Error('No complaint selected to assign');

    try {
      await fetchSafe(() => api.put(`/admin/complaints/${selectedComplaint}`, {
        dept_id: departmentId,
        status: 'In Progress',
        notes
      }));

      setComplaints(prev => prev.map(c =>
        c.report_id === selectedComplaint
          ? { ...c, status: 'In Progress', dept_id: departmentId }
          : c
      ));
      setErrorMsg(`Complaint #${selectedComplaint} assigned to department`);
    } catch (err) {
      console.error('Assignment failed', err);
      setErrorMsg(err.message || 'Failed to assign complaint');
      throw err;
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await fetchSafe(() => api.delete(`/admin/users/${userId}`));
      setUsers(prev => prev.filter(u => u.user_id !== userId));
      setTotalUsers(prev => prev - 1);
      setErrorMsg(`User #${userId} deleted successfully`);
    } catch (err) {
      console.error('Delete user failed', err);
      setErrorMsg(err.message || 'Failed to delete user');
      throw err;
    }
  };

  const complaintStatusVariant = (status) => {
    switch (status) {
      case 'Resolved': return 'success';
      case 'Rejected': return 'danger';
      case 'In Progress': return 'primary';
      case 'Pending': return 'warning';
      default: return 'secondary';
    }
  };

  const priorityBadgeVariant = (p) => {
    if (!p) return 'secondary';
    switch (p) {
      case 'High': return 'danger';
      case 'Medium': return 'warning';
      case 'Low': return 'secondary';
      default: return 'secondary';
    }
  };

  const applyFiltersFromUI = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPage(1);
  };

  const totalPages = useMemo(() => Math.max(1, Math.ceil((totalComplaints || 0) / perPage)), [totalComplaints, perPage]);

  if (!user) {
    return <LoadingCenter message="Redirecting to login..." />;
  }

  if (loading && !stats) {
    return <LoadingCenter />;
  }

  return (
    <>
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <Navbar.Brand>CyberGuard Admin Panel</Navbar.Brand>
          <Navbar.Toggle />
          <Navbar.Collapse>
            <Nav className="me-auto">
              <Nav.Link active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')}>Dashboard</Nav.Link>
              <Nav.Link active={activeTab === 'complaints'} onClick={() => setActiveTab('complaints')}>Complaints</Nav.Link>
              <Nav.Link active={activeTab === 'users'} onClick={() => setActiveTab('users')}>Users</Nav.Link>
              <Nav.Link active={activeTab === 'activities'} onClick={() => setActiveTab('activities')}>Activities</Nav.Link>
            </Nav>

            <Nav>
              <Navbar.Text className="me-3">Signed in as: <strong>{user.username || user.name}</strong></Navbar.Text>
              <Button variant="outline-light" size="sm" onClick={logout}>Logout</Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="my-4">
        {errorMsg && <Alert variant="info" onClose={() => setErrorMsg('')} dismissible>{errorMsg}</Alert>}

        {activeTab === 'dashboard' && (
          <>
            <h2 className="mb-4">Dashboard</h2>
            <Row className="mb-4">
              <Col md={3}><StatsCard title="Total Users" value={totalUsers} /></Col>
              <Col md={3}><StatsCard title="Total Complaints" value={totalComplaints} /></Col>
              <Col md={3}><StatsCard title="Pending" value={stats?.pending_complaints || 0} /></Col>
              <Col md={3}><StatsCard title="Resolved" value={stats?.resolved_complaints || 0} /></Col>
            </Row>

            <Row>
              <Col md={6}>
                <Card className="mb-4">
                  <Card.Header>Complaints by Type</Card.Header>
                  <Card.Body style={{ maxHeight: 300, overflowY: 'auto' }}>
                    <Table hover size="sm" className="mb-0">
                      <thead>
                        <tr><th>Type</th><th>Count</th></tr>
                      </thead>
                      <tbody>
                        {stats?.complaints_by_type?.map(t => (
                          <tr key={t.type}><td>{t.type}</td><td>{t.count}</td></tr>
                        )) || <tr><td colSpan="2" className="text-center">No data</td></tr>}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>

              <Col md={6}>
                <Card className="mb-4">
                  <Card.Header>Complaints by Priority</Card.Header>
                  <Card.Body style={{ maxHeight: 300, overflowY: 'auto' }}>
                    <Table hover size="sm" className="mb-0">
                      <thead><tr><th>Priority</th><th>Count</th></tr></thead>
                      <tbody>
                        {stats?.complaints_by_priority?.map(p => (
                          <tr key={p.priority}>
                            <td><Badge bg={priorityBadgeVariant(p.priority)}>{p.priority}</Badge></td>
                            <td>{p.count}</td>
                          </tr>
                        )) || <tr><td colSpan="2" className="text-center">No data</td></tr>}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}

        {activeTab === 'complaints' && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2>Complaint Management</h2>
              <div style={{ minWidth: 420 }}>
                <InputGroup>
                  <Form.Select value={filters.status} onChange={(e) => applyFiltersFromUI({ status: e.target.value })} style={{ maxWidth: 160 }}>
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </Form.Select>

                  <Form.Select value={filters.type} onChange={(e) => applyFiltersFromUI({ type: e.target.value })} style={{ maxWidth: 160 }}>
                    <option value="">All Types</option>
                    <option value="Cyber Bullying">Cyber Bullying</option>
                    <option value="Fraud">Fraud</option>
                    <option value="Harassment">Harassment</option>
                    <option value="Data Breach">Data Breach</option>
                    <option value="Other">Other</option>
                  </Form.Select>

                  <FormControl placeholder="Search complaints..." value={searchQ} onChange={(e) => { setSearchQ(e.target.value); setPage(1); }} />
                </InputGroup>
              </div>
            </div>

            <Card className="mb-3">
              <Card.Body style={{ padding: 0 }}>
                <Table striped bordered hover responsive className="mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: 70 }}>ID</th>
                      <th>Title</th>
                      <th>Complainant</th>
                      <th>Type</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th style={{ width: 200 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.length === 0 ? (
                      <tr><td colSpan="8" className="text-center py-4">No complaints found.</td></tr>
                    ) : complaints.map(c => (
                      <tr key={c.report_id}>
                        <td>{c.report_id}</td>
                        <td style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title || 'No title'}</td>
                        <td>{c.name || c.complainant_name || '—'}</td>
                        <td><Badge bg="info" pill>{c.type || '—'}</Badge></td>
                        <td><Badge bg={priorityBadgeVariant(c.priority)}>{c.priority || 'Low'}</Badge></td>
                        <td><Badge bg={complaintStatusVariant(c.status)}>{c.status || 'Pending'}</Badge></td>
                        <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}</td>
                        <td>
                          <div className="d-flex">
                            <Button size="sm" variant="outline-primary" className="me-2" onClick={() => {
                              window.alert(`Complaint ${c.report_id}\n\n${c.description || 'No description'}`);
                            }}>View</Button>

                            <Button size="sm" variant="outline-success" className="me-2"
                              onClick={() => handleStatusChange(c.report_id, 'Resolved')}
                              disabled={c.status === 'Resolved'}>
                              Mark Solved
                            </Button>

                            <Button size="sm" variant="outline-info" className="me-2" onClick={() => {
                              setSelectedComplaint(c.report_id);
                              setShowAssignModal(true);
                            }}>
                              Assign
                            </Button>

                            <Button size="sm" variant="outline-danger" onClick={async () => {
                              if (!window.confirm('Reject this complaint?')) return;
                              await handleStatusChange(c.report_id, 'Rejected');
                            }}>
                              Reject
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>

            <div className="d-flex justify-content-between align-items-center">
              <div className="text-muted">Showing page {page} of {totalPages}</div>
              <Pagination>
                <Pagination.First onClick={() => setPage(1)} disabled={page === 1} />
                <Pagination.Prev onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} />
                <Pagination.Item active>{page}</Pagination.Item>
                <Pagination.Next onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} />
                <Pagination.Last onClick={() => setPage(totalPages)} disabled={page === totalPages} />
              </Pagination>
            </div>
          </>
        )}

        {activeTab === 'users' && (
          <>
            <h2 className="mb-4">User Management</h2>
            <Card className="mb-3">
              <Card.Body style={{ padding: 0 }}>
                <Table striped bordered hover responsive className="mb-0">
                  <thead>
                    <tr>
                      <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr><td colSpan="8" className="text-center py-4">No users found.</td></tr>
                    ) : users.map(u => (
                      <tr key={u.user_id}>
                        <td>{u.user_id}</td>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone}</td>
                        <td><Badge bg={u.role === 'admin' ? 'primary' : 'secondary'}>{u.role || 'user'}</Badge></td>
                        <td>{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
                        <td><Badge bg={u.is_active ? 'success' : 'danger'}>{u.is_active ? 'Active' : 'Inactive'}</Badge></td>
                        <td>
                          <div className="d-flex">
                            <Button size="sm" variant="outline-danger" onClick={() => {
                              setUserToDelete(u);
                              setShowConfirmDelete(true);
                            }}>
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </>
        )}

        {activeTab === 'activities' && (
          <>
            <h2 className="mb-4">User Activities</h2>
            <Card>
              <Card.Body style={{ padding: 0 }}>
                <Table striped bordered hover responsive className="mb-0">
                  <thead>
                    <tr><th>ID</th><th>User</th><th>Activity</th><th>Description</th><th>When</th></tr>
                  </thead>
                  <tbody>
                    {activities.length === 0 ? (
                      <tr><td colSpan="5" className="text-center py-4">No activities found.</td></tr>
                    ) : activities.map(a => (
                      <tr key={a.history_id || a.id}>
                        <td>{a.history_id || a.id}</td>
                        <td>{a.name} ({a.email})</td>
                        <td>{a.action}</td>
                        <td style={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.comment}</td>
                        <td>{a.action_at ? new Date(a.action_at).toLocaleString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </>
        )}
      </Container>

      <AssignModal
        show={showAssignModal}
        onHide={() => { setShowAssignModal(false); setSelectedComplaint(null); }}
        complaint={complaints.find(c => c.report_id === selectedComplaint)}
        departments={departments}
        onAssign={handleAssign}
      />

      <ConfirmModal
        show={showConfirmDelete}
        onHide={() => { setShowConfirmDelete(false); setUserToDelete(null); }}
        title="Delete user"
        message={`Are you sure you want to delete user ${userToDelete?.name || userToDelete?.username || ''}? This action cannot be undone.`}
        onConfirm={async () => {
          if (!userToDelete) return;
          try {
            await handleDeleteUser(userToDelete.user_id);
          } catch (err) {
            setErrorMsg(err.message || 'Failed to delete user');
            throw err;
          } finally {
            setUserToDelete(null);
          }
        }}
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  );
};

export default AdminPanel;

