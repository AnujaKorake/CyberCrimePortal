import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Spinner, Alert, Badge } from 'react-bootstrap';
import { Filter, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'react-bootstrap-icons';

const HeatMap = ({ user }) => {
  const [selectedDistrict, setSelectedDistrict] = useState('All Districts');
  const [districtData, setDistrictData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    fetchHeatmapData();
  }, [user, timeRange]);

  const fetchHeatmapData = async () => {
    try {
      setLoading(true);
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

      const response = await fetch(`${API_BASE_URL}/heatmap?range=${timeRange}`, {
        headers: {
          'Authorization': `Token ${user.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch heatmap data');
      }

      const data = await response.json();
      setDistrictData(data.districts || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'High': return '#dc3545';
      case 'Medium': return '#ffc107';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp className="text-danger" />;
      case 'down': return <TrendingDown className="text-success" />;
      case 'stable': return <Minus className="text-muted" />;
      default: return null;
    }
  };

  const filteredData = selectedDistrict === 'All Districts'
    ? districtData
    : { [selectedDistrict]: districtData[selectedDistrict] };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading heatmap data...</p>
      </div>
    );
  }

  return (
    <Row>
      <Col md={12} className="mb-4">
        <Card className="border-0 shadow-sm">
          <Card.Header className="bg-white d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h6 className="mb-0 d-flex align-items-center">
                <AlertTriangle className="me-2 text-warning" />
                Cybercrime Heat Map - Bihar
              </h6>
              <small className="text-muted">Real-time incident distribution</small>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <Form.Select
                style={{ width: '200px' }}
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </Form.Select>
              <Form.Select
                style={{ width: '200px' }}
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
              >
                <option value="All Districts">All Districts</option>
                {Object.keys(districtData).map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </Form.Select>
            </div>
          </Card.Header>
          <Card.Body>
            {error && <Alert variant="danger">{error}</Alert>}

            <div className="position-relative">
              <div className="bg-light rounded d-flex align-items-center justify-content-center position-relative"
                style={{ height: '500px', minHeight: '300px' }}>
                <div className="text-center p-4">
                  <h5>Interactive Heat Map Visualization</h5>
                  <p className="text-muted mb-4">
                    This would show a geographical map of Bihar with heat zones based on complaint density
                  </p>

                  <div className="d-flex justify-content-center gap-4 flex-wrap">
                    {['High', 'Medium', 'Low'].map(risk => (
                      <div key={risk} className="d-flex align-items-center">
                        <div className="rounded-circle me-2"
                          style={{ width: '15px', height: '15px', backgroundColor: getRiskColor(risk) }}></div>
                        <span>{risk} Risk</span>
                      </div>
                    ))}
                  </div>

                  {selectedDistrict !== 'All Districts' && districtData[selectedDistrict] && (
                    <div className="mt-4 p-3 bg-white rounded shadow-sm" style={{ maxWidth: '300px', margin: '0 auto' }}>
                      <h6 className="mb-2">{selectedDistrict}</h6>
                      <div className="d-flex justify-content-between">
                        <span>Complaints:</span>
                        <strong>{districtData[selectedDistrict].complaints}</strong>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Risk Level:</span>
                        <Badge bg={districtData[selectedDistrict].risk.toLowerCase()}>
                          {districtData[selectedDistrict].risk}
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </Col>

      <Col md={12}>
        <Card className="border-0 shadow-sm">
          <Card.Header className="bg-white d-flex justify-content-between align-items-center">
            <div>
              <h6 className="mb-0">District-wise Complaint Statistics</h6>
              <small className="text-muted">Last {timeRange === '7d' ? '7' : timeRange === '30d' ? '30' : '90'} days</small>
            </div>
            <Filter className="text-muted" />
          </Card.Header>
          <Card.Body>
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>District</th>
                    <th>Total Complaints</th>
                    <th>Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(filteredData).map(([district, data]) => (
                    <tr key={district} style={{ cursor: 'pointer' }} onClick={() => setSelectedDistrict(district)}>
                      <td><strong>{district}</strong></td>
                      <td><span className="fw-bold">{data.complaints}</span></td>
                      <td>
                        <Badge bg={data.risk.toLowerCase()} style={{ backgroundColor: getRiskColor(data.risk) }}>
                          {data.risk}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default HeatMap;