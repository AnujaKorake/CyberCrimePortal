// src/components/Sidebar.js
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css'; // Import optional CSS for styling

const Sidebar = ({ collapsed }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: 'fas fa-tachometer-alt', label: 'Dashboard' },
    { path: '/incidents', icon: 'fas fa-exclamation-triangle', label: 'Incident Reports' },
    { path: '/users', icon: 'fas fa-users', label: 'User Management' },
    { path: '/analytics', icon: 'fas fa-chart-bar', label: 'Analytics' },
    { path: '/awareness', icon: 'fas fa-book', label: 'Awareness Content' },
    { path: '/settings', icon: 'fas fa-cog', label: 'Settings' },
  ];

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <ul className="nav flex-column">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <li className="nav-item" key={item.path}>
              <Link
                to={item.path}
                className={`nav-link d-flex align-items-center ${isActive ? 'active' : ''}`}
              >
                <i className={`${item.icon} me-2`}></i>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            </li>
          );
        })}

        <li className="nav-item mt-auto">
          <Link className="nav-link d-flex align-items-center" to="/logout">
            <i className="fas fa-sign-out-alt me-2"></i>
            {!collapsed && <span>Logout</span>}
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
