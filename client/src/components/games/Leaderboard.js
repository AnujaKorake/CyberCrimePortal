import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Tabs, Tab, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { 
  Trophy, Star, Award, ArrowLeft, Fire, Search, Shield, PlayCircle
} from 'react-bootstrap-icons';
import './Leaderboard.css';

const Leaderboard = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('phishing_detective');
  const [leaderboards, setLeaderboards] = useState({});
  const [userRanks, setUserRanks] = useState({});
  const [error, setError] = useState('');

  const games = [
    { 
      id: 'phishing_detective', 
      name: 'Phishing Detective',
      icon: Search,
      color: '#667eea'
    },
    { 
      id: 'password_guardian', 
      name: 'Password Guardian',
      icon: Shield,
      color: '#f5576c'
    },
    { 
      id: 'scenario_survivor', 
      name: 'Scenario Survivor',
      icon: PlayCircle,
      color: '#00f2fe'
    }
  ];

  useEffect(() => {
    fetchLeaderboards();
  }, []);

  const fetchLeaderboards = async () => {
    try {
      const token = localStorage.getItem('token') || user?.token;
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

      // Fetch leaderboard for each game
      const leaderboardData = {};
      const userRankData = {};

      for (const game of games) {
        const response = await fetch(`${API_BASE_URL}/api/games/leaderboard/${game.id}`, {
          headers: { 'Authorization': `Token ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          leaderboardData[game.id] = data.leaderboard || [];
          userRankData[game.id] = data.user_rank;
        }
      }

      setLeaderboards(leaderboardData);
      setUserRanks(userRankData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching leaderboards:', error);
      setError('Failed to load leaderboards. Please try again later.');
      setLoading(false);
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return <Trophy size={24} className="text-warning" />;
    if (rank === 2) return <Award size={24} className="text-secondary" />;
    if (rank === 3) return <Award size={24} className="text-bronze" />;
    return <span className="rank-number">#{rank}</span>;
  };

  const getRankClass = (rank) => {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return '';
  };

  if (loading) {
    return (
      <Container className="leaderboard-container py-5">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading leaderboards...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="leaderboard-container py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="text-center mb-4">
            <div className="leaderboard-icon mb-3">
              <Trophy size={60} className="text-warning" />
            </div>
            <h1 className="display-4 fw-bold">
              <span className="gradient-text">Leaderboards</span>
            </h1>
            <p className="lead text-muted">
              Compete with other cyber defenders and climb to the top!
            </p>
          </div>
          <Button 
            variant="outline-secondary" 
            onClick={() => navigate('/games')}
            className="mb-3"
          >
            <ArrowLeft className="me-2" />
            Back to Games
          </Button>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tabs for Different Games */}
      <Row>
        <Col>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-4"
            fill
          >
            {games.map((game) => {
              const GameIcon = game.icon;
              return (
                <Tab
                  key={game.id}
                  eventKey={game.id}
                  title={
                    <span>
                      <GameIcon className="me-2" size={18} />
                      {game.name}
                    </span>
                  }
                >
                  <Card className="leaderboard-card border-0 shadow-lg">
                    {/* User's Rank Card */}
                    {userRanks[game.id] && (
                      <Card.Header className="user-rank-header">
                        <Row className="align-items-center">
                          <Col md={6}>
                            <h5 className="mb-0">
                              <Star className="text-warning me-2" />
                              Your Rank
                            </h5>
                          </Col>
                          <Col md={6} className="text-end">
                            <div className="d-flex justify-content-end align-items-center gap-3">
                              <div>
                                <Badge bg="primary" className="rank-badge">
                                  #{userRanks[game.id].rank}
                                </Badge>
                              </div>
                              <div className="text-end">
                                <div className="text-muted small">Total Score</div>
                                <div className="fw-bold fs-5">{userRanks[game.id].total_score.toLocaleString()}</div>
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </Card.Header>
                    )}

                    <Card.Body className="p-0">
                      {leaderboards[game.id] && leaderboards[game.id].length > 0 ? (
                        <Table responsive hover className="leaderboard-table mb-0">
                          <thead>
                            <tr>
                              <th width="80">Rank</th>
                              <th>Player</th>
                              <th className="text-center">Score</th>
                              <th className="text-center">Weekly</th>
                              <th className="text-center">Monthly</th>
                            </tr>
                          </thead>
                          <tbody>
                            {leaderboards[game.id].map((entry, index) => (
                              <tr 
                                key={entry.leaderboard_id} 
                                className={`${getRankClass(entry.rank)} ${entry.user === user?.user_id ? 'current-user' : ''}`}
                              >
                                <td className="text-center rank-cell">
                                  {getRankBadge(entry.rank)}
                                </td>
                                <td>
                                  <div className="d-flex align-items-center">
                                    <div className="player-avatar me-2">
                                      {entry.user_name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="fw-bold">
                                        {entry.user_name}
                                        {entry.user === user?.user_id && (
                                          <Badge bg="info" className="ms-2 small">You</Badge>
                                        )}
                                      </div>
                                      <small className="text-muted">{entry.user_email}</small>
                                    </div>
                                  </div>
                                </td>
                                <td className="text-center">
                                  <Badge bg="primary" pill className="score-badge">
                                    <Trophy size={14} className="me-1" />
                                    {entry.total_score.toLocaleString()}
                                  </Badge>
                                </td>
                                <td className="text-center">
                                  <span className="text-muted">
                                    {entry.weekly_score.toLocaleString()}
                                  </span>
                                </td>
                                <td className="text-center">
                                  <span className="text-muted">
                                    {entry.monthly_score.toLocaleString()}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      ) : (
                        <div className="text-center py-5">
                          <Fire size={48} className="text-muted mb-3" />
                          <p className="text-muted">No players yet. Be the first to play!</p>
                          <Button variant="primary" onClick={() => navigate(`/games/${game.id.replace('_', '-')}`)}>
                            Play Now
                          </Button>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Tab>
              );
            })}
          </Tabs>
        </Col>
      </Row>

      {/* Info Section */}
      <Row className="mt-4">
        <Col>
          <Alert variant="info">
            <h6 className="fw-bold">📊 How Rankings Work:</h6>
            <ul className="mb-0">
              <li>Rankings are based on your <strong>total score</strong> across all games played</li>
              <li>Weekly and monthly scores show your recent performance</li>
              <li>Play more games to improve your rank!</li>
              <li>Leaderboards update in real-time after each game</li>
            </ul>
          </Alert>
        </Col>
      </Row>
    </Container>
  );
};

export default Leaderboard;

