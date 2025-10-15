// src/components/AnalyticsDashboard.js
import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AnalyticsDashboard = () => {
  // Complaint type distribution data
  const typeData = {
    labels: ['Theft', 'Fraud', 'Harassment', 'Agriculture', 'Infrastructure'],
    datasets: [
      {
        label: 'Complaints by Type',
        data: [65, 59, 80, 45, 56],
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Status distribution data
  const statusData = {
    labels: ['Pending', 'In Progress', 'Resolved'],
    datasets: [
      {
        label: 'Complaints by Status',
        data: [38, 24, 80],
        backgroundColor: [
          'rgba(255, 159, 64, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(75, 192, 192, 0.7)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Monthly trend data
  const trendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
    datasets: [
      {
        label: 'Complaints Trend',
        data: [65, 59, 80, 81, 56, 55, 72, 68, 60],
        fill: false,
        backgroundColor: 'rgba(75, 192, 192, 0.7)',
        borderColor: 'rgba(75, 192, 192, 1)',
        tension: 0.1,
      },
    ],
  };

  // Resolution time data
  const resolutionData = {
    labels: ['<1 Day', '1-3 Days', '3-7 Days', '1-2 Weeks', '>2 Weeks'],
    datasets: [
      {
        label: 'Resolution Time',
        data: [15, 29, 30, 41, 25],
        backgroundColor: 'rgba(153, 102, 255, 0.7)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  return (
    <Row>
      <Col md={6} className="mb-4">
        <Card className="border-0 shadow-sm h-100">
          <Card.Header className="bg-white">
            <h6 className="mb-0">Complaints by Type</h6>
          </Card.Header>
          <Card.Body>
            <Pie data={typeData} options={options} />
          </Card.Body>
        </Card>
      </Col>
      <Col md={6} className="mb-4">
        <Card className="border-0 shadow-sm h-100">
          <Card.Header className="bg-white">
            <h6 className="mb-0">Complaints by Status</h6>
          </Card.Header>
          <Card.Body>
            <Bar data={statusData} options={options} />
          </Card.Body>
        </Card>
      </Col>
      <Col md={6} className="mb-4">
        <Card className="border-0 shadow-sm h-100">
          <Card.Header className="bg-white">
            <h6 className="mb-0">Monthly Trend</h6>
          </Card.Header>
          <Card.Body>
            <Line data={trendData} options={options} />
          </Card.Body>
        </Card>
      </Col>
      <Col md={6} className="mb-4">
        <Card className="border-0 shadow-sm h-100">
          <Card.Header className="bg-white">
            <h6 className="mb-0">Resolution Time</h6>
          </Card.Header>
          <Card.Body>
            <Bar data={resolutionData} options={options} />
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default AnalyticsDashboard;