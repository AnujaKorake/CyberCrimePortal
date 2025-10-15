import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Button, Container, Dropdown, Badge, Modal, Offcanvas } from 'react-bootstrap';
import { Shield, Person, Bell, Lock, BoxArrowRight, Gear, List, ExclamationTriangle } from 'react-bootstrap-icons';
import { useNavigate, useLocation } from 'react-router-dom';

const Header = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Security Alert', message: 'New phishing campaign detected', time: '2 hours ago', read: false, priority: 'high' },
    { id: 2, title: 'System Update', message: 'Security patches installed successfully', time: '1 day ago', read: true, priority: 'medium' },
    { id: 3, title: 'Welcome', message: 'Your account is now secured with 2FA', time: '2 days ago', read: true, priority: 'low' }
  ]);
  const [lastLogin, setLastLogin] = useState('');

  useEffect(() => {
    const loginTime = localStorage.getItem('lastLoginTime');
    if (loginTime) setLastLogin(new Date(loginTime).toLocaleString());
  }, [user]);

  const handleNavigation = (path) => {
    navigate(path);
    setShowMobileMenu(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('lastLoginTime');
    localStorage.removeItem('userSessionToken');
    onLogout();
  };

  const markNotificationAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  // Security Status Modal
  const SecurityStatusModal = () => (
    <Modal show={showSecurityModal} onHide={() => setShowSecurityModal(false)} centered>
      <Modal.Header closeButton className="bg-dark text-white">
        <Modal.Title><Shield className="me-2" />Security Status</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="mb-3">
          <h6>Current Session</h6>
          <p>Last login: {lastLogin || 'Not available'}</p>
          <p>IP Address: Secure ••••••••</p>
          <p>Device: This browser</p>
        </div>
        <div className="mb-3">
          <h6>Security Recommendations</h6>
          <ul className="list-unstyled">
            <li className="mb-1"><Badge bg="success" className="me-2">✓</Badge> HTTPS Connection</li>
            <li className="mb-1"><Badge bg="success" className="me-2">✓</Badge> Secure Cookies</li>
            {user ? (
              <>
                <li className="mb-1"><Badge bg="warning" className="me-2">!</Badge> Enable Two-Factor Authentication</li>
                <li className="mb-1"><Badge bg="info" className="me-2">i</Badge> Regular password update recommended</li>
              </>
            ) : (
              <li className="mb-1"><Badge bg="info" className="me-2">i</Badge> Log in for enhanced security features</li>
            )}
          </ul>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-dark" onClick={() => setShowSecurityModal(false)}>Close</Button>
        {user && <Button variant="primary" onClick={() => { setShowSecurityModal(false); navigate('/security'); }}>Security Settings</Button>}
      </Modal.Footer>
    </Modal>
  );

  // Notifications Panel
  const NotificationsPanel = () => (
    <Offcanvas show={showNotifications} onHide={() => setShowNotifications(false)} placement="end">
      <Offcanvas.Header closeButton className="bg-light">
        <Offcanvas.Title>
          <Bell className="me-2" />
          Notifications
          {unreadNotificationsCount > 0 && <Badge bg="danger" className="ms-2">{unreadNotificationsCount}</Badge>}
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="p-0">
        {notifications.length === 0 ? (
          <div className="text-center p-4 text-muted">
            <Bell size={48} className="mb-2" />
            <p>No notifications</p>
          </div>
        ) : (
          <div className="list-group list-group-flush">
            {notifications.map(n => (
              <div key={n.id} className={`list-group-item list-group-item-action ${!n.read ? 'bg-light' : ''}`} onClick={() => markNotificationAsRead(n.id)}>
                <div className="d-flex align-items-center">
                  {n.priority === 'high' && <ExclamationTriangle className="text-danger me-2" />}
                  <div className="flex-grow-1">
                    <h6 className="mb-0">{n.title}</h6>
                    <p className="mb-0 small text-muted">{n.message}</p>
                    <small className="text-muted">{n.time}</small>
                  </div>
                  {!n.read && <Badge bg="primary" pill>New</Badge>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );

  // Mobile Menu
  const MobileMenu = () => (
    <Offcanvas show={showMobileMenu} onHide={() => setShowMobileMenu(false)} placement="end">
      <Offcanvas.Header closeButton className="bg-dark text-white">
        <Offcanvas.Title><Shield className="me-2" />CyberGuard</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        <Nav className="flex-column">
          <Nav.Link className={location.pathname === '/' ? 'active fw-bold' : ''} onClick={() => handleNavigation('/')}>Home</Nav.Link>
          <Nav.Link className={location.pathname === '/report' ? 'active fw-bold' : ''} onClick={() => handleNavigation('/report')}>Report Incident</Nav.Link>
          <Nav.Link className={location.pathname === '/awareness' ? 'active fw-bold' : ''} onClick={() => handleNavigation('/awareness')}>Security Awareness</Nav.Link>
          {user && user.user_type === 'admin' && <Nav.Link className={location.pathname === '/admin' ? 'active fw-bold' : ''} onClick={() => handleNavigation('/admin')}>Admin Dashboard</Nav.Link>}
          <hr />
          {user && (
            <>
              <div className="px-3 py-2 bg-light rounded mb-3">
                <div className="d-flex align-items-center">
                  <Person className="me-2" />
                  <div><strong>{user.name}</strong>{user.user_type === 'admin' && <Badge bg="warning" className="ms-2">Admin</Badge>}</div>
                </div>
              </div>
              <Button variant="outline-dark" className="mb-2" onClick={() => handleNavigation('/profile')}><Gear className="me-2" />Profile Settings</Button>
              <Button variant="outline-danger" onClick={handleLogout}><BoxArrowRight className="me-2" />Logout</Button>
            </>
          )}
        </Nav>
      </Offcanvas.Body>
    </Offcanvas>
  );

  return (
    <>
      <Navbar bg="dark" variant="dark" expand="lg" sticky="top" className="shadow">
        <Container>
          <Navbar.Brand onClick={() => navigate('/')} className="d-flex align-items-center" style={{ cursor: 'pointer' }}>
            <Shield className="me-2" size={30} style={{ color: '#0dcaf0' }} />
            <span style={{ fontWeight: 'bold', fontSize: '1.5rem' }}>CyberGuard</span>
          </Navbar.Brand>

          <div className="d-flex align-items-center d-lg-none">
            <Button variant="outline-light" className="me-2 position-relative" onClick={() => setShowNotifications(true)}>
              <Bell />
              {unreadNotificationsCount > 0 && <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle" style={{ fontSize: '0.6rem' }}>{unreadNotificationsCount}</Badge>}
            </Button>
            <Button variant="outline-light" onClick={() => setShowMobileMenu(true)}><List /></Button>
          </div>

          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link active={location.pathname === '/'} onClick={() => navigate('/')} className={location.pathname === '/' ? 'active fw-bold' : ''}>Home</Nav.Link>
              <Nav.Link active={location.pathname === '/report'} onClick={() => navigate('/report')} className={location.pathname === '/report' ? 'active fw-bold' : ''}>Report Incident</Nav.Link>
              <Nav.Link active={location.pathname === '/awareness'} onClick={() => navigate('/awareness')} className={location.pathname === '/awareness' ? 'active fw-bold' : ''}>Security Awareness</Nav.Link>
              {user && user.user_type === 'admin' && <Nav.Link active={location.pathname === '/admin'} onClick={() => navigate('/admin')} className={location.pathname === '/admin' ? 'active fw-bold' : ''}>Admin Dashboard</Nav.Link>}
            </Nav>

            <Nav className="align-items-center">
              <Button variant="outline-info" size="sm" className="me-2 d-none d-md-block" onClick={() => setShowSecurityModal(true)} title="Security Status">
                <Lock className="me-1" />Security
              </Button>

              <Button variant="outline-light" size="sm" className="me-2 position-relative d-none d-lg-block" onClick={() => setShowNotifications(true)} title="Notifications">
                <Bell />
                {unreadNotificationsCount > 0 && <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle" style={{ fontSize: '0.6rem' }}>{unreadNotificationsCount}</Badge>}
              </Button>

              {user && (
                <Dropdown align="end">
                  <Dropdown.Toggle variant="outline-light" id="user-dropdown" className="d-flex align-items-center">
                    <Person className="me-1" />{user.name}
                    {user.user_type === 'admin' && <Badge bg="warning" className="ms-2">Admin</Badge>}
                  </Dropdown.Toggle>
                  <Dropdown.Menu className="shadow">
                    <Dropdown.Header>Signed in as <strong>{user.email}</strong></Dropdown.Header>
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={() => navigate('/profile')}><Gear className="me-2" />Profile Settings</Dropdown.Item>
                    <Dropdown.Item onClick={() => setShowSecurityModal(true)}><Lock className="me-2" />Security Status</Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={handleLogout} className="text-danger"><BoxArrowRight className="me-2" />Logout</Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <SecurityStatusModal />
      <NotificationsPanel />
      <MobileMenu />
    </>
  );
};

export default Header;
