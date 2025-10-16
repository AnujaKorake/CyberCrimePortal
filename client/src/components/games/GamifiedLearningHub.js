import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, ProgressBar, Modal, Alert } from 'react-bootstrap';
import { 
  Trophy, Star, Search, Shield, Award, GraphUp, 
  PlayCircle, Clock, CheckCircle, Fire
} from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';
import './GamifiedLearningHub.css';

const GamifiedLearningHub = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [showAchievements, setShowAchievements] = useState(false);
  const [stats, setStats] = useState({
    totalScore: 0,
    totalGames: 0,
    totalAchievements: 0,
    level: 1,
    xp: 0
  });

  // Game definitions
  const games = [
    {
      id: 'phishing_detective',
      title: 'Phishing Detective Challenge',
      description: 'Become a cyber detective! Analyze emails and identify phishing attempts. Spot the red flags and protect yourself from scammers.',
      icon: Search,
      color: 'danger',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      difficulty: 'Beginner',
      duration: '5-10 min',
      path: '/games/phishing-detective',
      features: ['10 Email Scenarios', 'Real-time Feedback', 'Detective Badges']
    },
    {
      id: 'password_guardian',
      title: 'Password Guardian Arena',
      description: 'Build an unbreakable password fortress! Watch your passwords defend against brute force attacks, dictionary hackers, and more.',
      icon: Shield,
      color: 'success',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      difficulty: 'Beginner',
      duration: '3-7 min',
      path: '/games/password-guardian',
      features: ['Password Strength Meter', 'Attack Simulations', 'Guardian Achievements']
    },
    {
      id: 'scenario_survivor',
      title: 'Cyber Scenario Survivor',
      description: 'Navigate through dangerous cyber situations! Make the right choices to survive phishing calls, USB traps, and social engineering attacks.',
      icon: PlayCircle,
      color: 'warning',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      difficulty: 'Intermediate',
      duration: '5-8 min',
      path: '/games/scenario-survivor',
      features: ['Story-based Gameplay', 'Multiple Endings', 'Survivor Badges']
    }
  ];

  useEffect(() => {
    fetchGameData();
  }, []);

  // Refresh data when user comes back to this page
  useEffect(() => {
    const handleFocus = () => {
      fetchGameData();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const fetchGameData = async () => {
    try {
      const token = localStorage.getItem('token') || user?.token;
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

      // Fetch game progress
      const progressRes = await fetch(`${API_BASE_URL}/api/games/progress`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      
      if (progressRes.ok) {
        const progressData = await progressRes.json();
        setProgress(Array.isArray(progressData) ? progressData : []);
        
        // Calculate total stats
        const totalScore = progressData.reduce((sum, p) => sum + p.total_score, 0);
        const totalGames = progressData.reduce((sum, p) => sum + p.games_played, 0);
        const maxLevel = Math.max(...progressData.map(p => p.level), 1);
        const maxXP = Math.max(...progressData.map(p => p.experience_points), 0);
        
        setStats({
          totalScore,
          totalGames,
          totalAchievements: achievements.length,
          level: maxLevel,
          xp: maxXP
        });
      }

      // Fetch achievements
      const achievementsRes = await fetch(`${API_BASE_URL}/api/games/achievements`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      
      if (achievementsRes.ok) {
        const achievementsData = await achievementsRes.json();
        setAchievements(achievementsData.achievements || []);
        setStats(prev => ({ ...prev, totalAchievements: achievementsData.achievements?.length || 0 }));
      }

    } catch (error) {
      console.error('Error fetching game data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGameProgress = (gameId) => {
    return progress.find(p => p.game_type === gameId);
  };

  const getDifficultyBadge = (difficulty) => {
    const variants = {
      'Beginner': 'success',
      'Intermediate': 'warning',
      'Advanced': 'danger'
    };
    return variants[difficulty] || 'secondary';
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading your gaming profile...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4 gamified-learning-hub">
      {/* Hero Section */}
      <div className="hero-section text-center mb-5">
        <div className="hero-icon-wrapper mb-3">
          <Trophy size={60} className="text-warning hero-icon" />
        </div>
        <h1 className="display-4 fw-bold mb-3">
          <span className="gradient-text">Cyber Security Games</span>
        </h1>
        <p className="lead text-muted">
          Learn cyber security through fun, interactive games. Earn badges, climb leaderboards, and become a cyber expert!
        </p>
      </div>

      {/* Stats Dashboard */}
      <Row className="mb-5">
        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card border-0 shadow-sm h-100">
            <Card.Body className="text-center">
              <div className="stats-icon mb-2" style={{ color: '#667eea' }}>
                <Star size={32} />
              </div>
              <h3 className="mb-1">{stats.totalScore.toLocaleString()}</h3>
              <p className="text-muted mb-0 small">Total Points</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card border-0 shadow-sm h-100">
            <Card.Body className="text-center">
              <div className="stats-icon mb-2" style={{ color: '#f5576c' }}>
                <PlayCircle size={32} />
              </div>
              <h3 className="mb-1">{stats.totalGames}</h3>
              <p className="text-muted mb-0 small">Games Played</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card border-0 shadow-sm h-100">
            <Card.Body className="text-center">
              <div className="stats-icon mb-2" style={{ color: '#00f2fe' }}>
                <Award size={32} />
              </div>
              <h3 className="mb-1">{stats.totalAchievements}</h3>
              <p className="text-muted mb-0 small">Achievements</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="stats-card border-0 shadow-sm h-100">
            <Card.Body className="text-center">
              <div className="stats-icon mb-2" style={{ color: '#ffd700' }}>
                <Fire size={32} />
              </div>
              <h3 className="mb-1">Level {stats.level}</h3>
              <p className="text-muted mb-0 small">{stats.xp} XP</p>
              <ProgressBar 
                now={(stats.xp % 1000) / 10} 
                className="mt-2" 
                style={{ height: '4px' }}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex gap-2 justify-content-center flex-wrap">
            <Button 
              variant="outline-primary" 
              onClick={() => setShowAchievements(true)}
              className="d-flex align-items-center gap-2"
            >
              <Trophy size={18} />
              View Achievements
            </Button>
            <Button 
              variant="outline-success" 
              onClick={() => navigate('/games/leaderboard')}
              className="d-flex align-items-center gap-2"
            >
              <GraphUp size={18} />
              Leaderboard
            </Button>
          </div>
        </Col>
      </Row>

      {/* Games Grid */}
      <Row>
        <Col xs={12} className="mb-3">
          <h2 className="h4 fw-bold">Choose Your Challenge</h2>
          <p className="text-muted">Select a game to start learning and earning points!</p>
        </Col>

        {games.map((game) => {
          const GameIcon = game.icon;
          const gameProgress = getGameProgress(game.id);

          return (
            <Col key={game.id} lg={4} md={6} className="mb-4">
              <Card className="game-card h-100 border-0 shadow-sm">
                <div 
                  className="game-card-header" 
                  style={{ background: game.gradient }}
                >
                  <div className="game-icon-wrapper">
                    <GameIcon size={48} className="text-white" />
                  </div>
                </div>
                
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title mb-0">{game.title}</h5>
                    <Badge bg={getDifficultyBadge(game.difficulty)} pill>
                      {game.difficulty}
                    </Badge>
                  </div>
                  
                  <p className="text-muted small mb-3">{game.description}</p>
                  
                  {/* Features */}
                  <div className="mb-3">
                    {game.features.map((feature, idx) => (
                      <div key={idx} className="d-flex align-items-center mb-1">
                        <CheckCircle size={14} className="text-success me-2" />
                        <small className="text-muted">{feature}</small>
                      </div>
                    ))}
                  </div>

                  {/* Game Stats */}
                  {gameProgress && (
                    <div className="game-stats mb-3">
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Best Score</span>
                        <span className="fw-bold">{gameProgress.high_score}</span>
                      </div>
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Games Played</span>
                        <span className="fw-bold">{gameProgress.games_played}</span>
                      </div>
                      <div className="d-flex justify-content-between small text-muted">
                        <span>Win Rate</span>
                        <span className="fw-bold">{gameProgress.win_rate}%</span>
                      </div>
                    </div>
                  )}

                  {/* Duration */}
                  <div className="d-flex align-items-center text-muted small mb-3">
                    <Clock size={14} className="me-1" />
                    <span>{game.duration}</span>
                  </div>

                  {/* Play Button */}
                  <Button 
                    variant={game.color}
                    className="w-100 mt-auto d-flex align-items-center justify-content-center gap-2"
                    onClick={() => navigate(game.path)}
                  >
                    <PlayCircle size={18} />
                    {gameProgress ? 'Play Again' : 'Start Game'}
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Achievements Modal */}
      <Modal show={showAchievements} onHide={() => setShowAchievements(false)} size="lg" centered>
        <Modal.Header closeButton className="border-bottom-0">
          <Modal.Title className="d-flex align-items-center gap-2">
            <Trophy className="text-warning" />
            Your Achievements
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {achievements.length === 0 ? (
            <Alert variant="info" className="text-center">
              <Award size={48} className="mb-3" />
              <p className="mb-0">Play games to earn your first achievement!</p>
            </Alert>
          ) : (
            <Row>
              {achievements.map((achievement) => (
                <Col key={achievement.achievement_id} md={6} className="mb-3">
                  <Card className="achievement-card border-0 shadow-sm">
                    <Card.Body>
                      <div className="d-flex align-items-start gap-3">
                        <div className={`achievement-icon bg-${achievement.badge_type === 'gold' ? 'warning' : achievement.badge_type === 'silver' ? 'secondary' : 'success'}`}>
                          <Award size={24} className="text-white" />
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{achievement.badge_name}</h6>
                          <p className="text-muted small mb-1">{achievement.description}</p>
                          <small className="text-muted">
                            Earned {new Date(achievement.earned_at).toLocaleDateString()}
                          </small>
                        </div>
                        <Badge bg={achievement.badge_type === 'gold' ? 'warning' : achievement.badge_type === 'silver' ? 'secondary' : 'success'}>
                          {achievement.badge_type}
                        </Badge>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Modal.Body>
      </Modal>

    </Container>
  );
};

export default GamifiedLearningHub;

