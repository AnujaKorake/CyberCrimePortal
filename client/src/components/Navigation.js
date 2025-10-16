// // src/components/Navigation.js
// import React from 'react';
// import { Navbar, Nav, Container, Button } from 'react-bootstrap';
// import { LinkContainer } from 'react-router-bootstrap';
// import { ShieldCheck, Person, BoxArrowRight } from 'react-bootstrap-icons';

// const Navigation = ({ user, onLogout }) => {
//   return (
//     <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow-sm">
//       <Container>
//         <LinkContainer to="/dashboard">
//           <Navbar.Brand className="d-flex align-items-center">
//             <ShieldCheck className="me-2" size={20} />
//             CyberSafe Portal
//           </Navbar.Brand>
//         </LinkContainer>

//         <Navbar.Toggle aria-controls="basic-navbar-nav" />
//         <Navbar.Collapse id="basic-navbar-nav">
//           <Nav className="me-auto">
//             <LinkContainer to="/dashboard">
//               <Nav.Link>Dashboard</Nav.Link>
//             </LinkContainer>
//             <LinkContainer to="/report">
//               <Nav.Link>Report Incident</Nav.Link>
//             </LinkContainer>
//             <LinkContainer to="/awareness">
//               <Nav.Link>Awareness Hub</Nav.Link>
//             </LinkContainer>
//           </Nav>

//           <Nav className="align-items-center">
//             {user && (
//               <Nav.Item className="d-flex align-items-center text-light me-3">
//                 <Person className="me-1" size={16} />
//                 <span>{user.name}</span>
//               </Nav.Item>
//             )}
//             <Button
//               variant="outline-light"
//               size="sm"
//               onClick={onLogout}
//               className="d-flex align-items-center"
//             >
//               <BoxArrowRight className="me-1" size={16} />
//               Logout
//             </Button>
//           </Nav>
//         </Navbar.Collapse>
//       </Container>
//     </Navbar>
//   );
// };

// export default Navigation;
// src/components/Navigation.js
import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Button, Badge } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { ShieldCheck, Person, BoxArrowRight, Eye } from 'react-bootstrap-icons';

const Navigation = ({ user, onLogout, showTrackBadge = false }) => {
  const [showTrack, setShowTrack] = useState(showTrackBadge);

  useEffect(() => {
    // Hide the track badge after 5 seconds
    if (showTrack) {
      const timer = setTimeout(() => {
        setShowTrack(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [showTrack]);

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow-sm">
      <Container>
        <LinkContainer to="/dashboard">
          <Navbar.Brand className="d-flex align-items-center">
            <ShieldCheck className="me-2" size={20} />
            CyberSafe Portal
          </Navbar.Brand>
        </LinkContainer>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/dashboard">
              <Nav.Link>Dashboard</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/report">
              <Nav.Link>Report Incident</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/awareness">
              <Nav.Link>Awareness Hub</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/games">
              <Nav.Link>Cyber Games</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/track">
              <Nav.Link className="d-flex align-items-center">
                Track
                {showTrack && (
                  <Badge bg="success" className="ms-1">
                    <Eye size={12} className="me-1" />
                    New
                  </Badge>
                )}
              </Nav.Link>
            </LinkContainer>
          </Nav>

          <Nav className="align-items-center">
            {user && (
              <Nav.Item className="d-flex align-items-center text-light me-3">
                <Person className="me-1" size={16} />
                <span>{user.name}</span>
              </Nav.Item>
            )}
            <Button
              variant="outline-light"
              size="sm"
              onClick={onLogout}
              className="d-flex align-items-center"
            >
              <BoxArrowRight className="me-1" size={16} />
              Logout
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;