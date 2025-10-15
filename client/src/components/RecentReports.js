import React, { useState, useEffect } from 'react';
import { Eye, Filter, Search, Clock, CheckCircle, ExclamationCircle } from 'react-bootstrap-icons';

const RecentReports = ({ user, onViewReport }) => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRecentReports();
  }, [user]);

  useEffect(() => {
    filterReports();
  }, [reports, filterStatus, filterPriority, searchTerm]);

  const fetchRecentReports = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

      const response = await fetch(`${API_BASE_URL}/reports/recent`, {
        headers: {
          'Authorization': `Token ${user.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch recent reports');
      }

      const data = await response.json();
      setReports(data.reports || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    let filtered = reports.filter(report => {
      const matchesStatus = filterStatus === 'All' || report.status === filterStatus;
      const matchesPriority = filterPriority === 'All' || report.priority === filterPriority;
      const matchesSearch = searchTerm === '' ||
        report.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.case_id?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesStatus && matchesPriority && matchesSearch;
    });
    setFilteredReports(filtered);
  };

  const getPriorityBadge = (priority) => {
    const classNames = {
      'High': 'bg-danger',
      'Medium': 'bg-warning text-dark',
      'Low': 'bg-success'
    };
    return <span className={`badge ${classNames[priority] || 'bg-secondary'} px-2 py-1`}>{priority}</span>;
  };

  const getStatusBadge = (status) => {
    const classNames = {
      'Pending': 'bg-warning text-dark',
      'In Progress': 'bg-info',
      'Resolved': 'bg-success',
      'Rejected': 'bg-danger',
      'Closed': 'bg-secondary'
    };
    return <span className={`badge ${classNames[status] || 'bg-secondary'} px-2 py-1`}>{status}</span>;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Resolved': return <CheckCircle className="text-success me-1" size={14} />;
      case 'In Progress': return <Clock className="text-warning me-1" size={14} />;
      case 'Pending': return <Clock className="text-secondary me-1" size={14} />;
      case 'Rejected': return <ExclamationCircle className="text-danger me-1" size={14} />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="recent-reports card shadow-sm mb-4">
        <div className="card-header bg-primary text-white">
          <h5 className="mb-0">Recent Incident Reports</h5>
        </div>
        <div className="card-body">
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2 text-muted">Loading reports...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="recent-reports card shadow-sm mb-4">
      <div className="card-header d-flex justify-content-between align-items-center bg-primary text-white flex-wrap gap-2">
        <h5 className="mb-0 d-flex align-items-center">
          <ExclamationCircle className="me-2" size={20} />
          Recent Incident Reports
        </h5>
        <div className="d-flex gap-2 flex-wrap">
          <div className="input-group input-group-sm" style={{ width: '200px' }}>
            <span className="input-group-text">
              <Search size={14} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="form-select form-select-sm"
            style={{ width: '120px' }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            className="form-select form-select-sm"
            style={{ width: '120px' }}
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <option value="All">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Case ID</th>
                <th>Title</th>
                <th>Type</th>
                <th>Date</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.length > 0 ? (
                filteredReports.slice(0, 10).map((report) => (
                  <tr key={report.report_id} className="align-middle">
                    <td>
                      <strong>#{report.case_id || report.report_id}</strong>
                    </td>
                    <td>
                      <span className="text-capitalize">{report.title || 'Untitled Report'}</span>
                    </td>
                    <td>
                      <span className="text-capitalize">{report.type || 'N/A'}</span>
                    </td>
                    <td>
                      <small>{new Date(report.incident_date).toLocaleDateString()}</small>
                    </td>
                    <td>{getPriorityBadge(report.priority)}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        {getStatusIcon(report.status)}
                        {getStatusBadge(report.status)}
                      </div>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary d-flex align-items-center"
                        onClick={() => onViewReport(report.report_id)}
                        title="View details"
                      >
                        <Eye size={14} className="me-1" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    <div className="text-muted">
                      <Filter size={32} className="mb-2" />
                      <p>No reports found{searchTerm ? ` matching "${searchTerm}"` : ''}</p>
                      <small>Try adjusting your filters or search term</small>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredReports.length > 10 && (
          <div className="card-footer bg-light d-flex justify-content-between align-items-center">
            <small className="text-muted">
              Showing 10 of {filteredReports.length} reports
            </small>
            <button className="btn btn-sm btn-outline-primary">
              View All Reports
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentReports;