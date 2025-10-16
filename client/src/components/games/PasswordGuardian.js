import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, ProgressBar, Alert, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, ShieldFillCheck, ShieldFillX, Lock, Unlock, 
  Trophy, Star, ArrowLeft, Award, Lightning, Clock
} from 'react-bootstrap-icons';
import './PasswordGuardian.css';

const PasswordGuardian = ({ user }) => {
  const navigate = useNavigate();
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [password, setPassword] = useState('');
  const [strength, setStrength] = useState(0);
  const [crackTime, setCrackTime] = useState('Instantly');
  const [attacksDefended, setAttacksDefended] = useState([]);
  const [currentAttack, setCurrentAttack] = useState(null);
  const [score, setScore] = useState(0);
  const [challengeMode, setChallengeMode] = useState(false);
  const [currentChallenge, setCurrentChallenge] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  const attacks = [
    {
      name: 'Brute Force',
      icon: Lightning,
      description: 'Tries every possible combination',
      defended: false,
      minStrength: 20
    },
    {
      name: 'Dictionary Attack',
      icon: '📖',
      description: 'Uses common words and phrases',
      defended: false,
      minStrength: 40
    },
    {
      name: 'Personal Info Thief',
      icon: '👤',
      description: 'Tries birthdays, names, and personal data',
      defended: false,
      minStrength: 60
    },
    {
      name: 'Pattern Detector',
      icon: '🔍',
      description: 'Identifies keyboard patterns',
      defended: false,
      minStrength: 75
    },
    {
      name: 'Rainbow Table',
      icon: '🌈',
      description: 'Uses pre-computed password hashes',
      defended: false,
      minStrength: 90
    }
  ];

  const challenges = [
    { 
      title: 'Beginner Fortress', 
      requirement: 'Create a password with at least 8 characters',
      minLength: 8,
      minStrength: 30,
      points: 100
    },
    { 
      title: 'Number Guardian', 
      requirement: 'Include uppercase, lowercase, and numbers',
      minLength: 10,
      minStrength: 50,
      points: 200
    },
    { 
      title: 'Symbol Master', 
      requirement: 'Add special characters (!@#$%)',
      minLength: 12,
      minStrength: 70,
      points: 300
    },
    { 
      title: 'Unbreakable Vault', 
      requirement: 'Create a password that takes 100+ years to crack',
      minLength: 15,
      minStrength: 95,
      points: 500
    }
  ];

  useEffect(() => {
    if (password) {
      calculateStrength(password);
    } else {
      setStrength(0);
      setCrackTime('Instantly');
      setAttacksDefended([]);
    }
  }, [password]);

  useEffect(() => {
    if (strength > 0 && gameStarted && !challengeMode) {
      simulateAttacks();
    }
  }, [strength, gameStarted]);

  const calculateStrength = (pwd) => {
    let strengthScore = 0;
    let timeScore = 0;

    // Length
    if (pwd.length >= 8) strengthScore += 20;
    if (pwd.length >= 12) strengthScore += 15;
    if (pwd.length >= 16) strengthScore += 15;

    // Character variety
    if (/[a-z]/.test(pwd)) strengthScore += 10;
    if (/[A-Z]/.test(pwd)) strengthScore += 10;
    if (/[0-9]/.test(pwd)) strengthScore += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) strengthScore += 15;

    // Complexity
    if (pwd.length >= 10 && /[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strengthScore += 5;
    if (/[^a-zA-Z0-9]/.test(pwd) && /[0-9]/.test(pwd)) strengthScore += 10;

    // Penalties
    if (/(.)\1{2,}/.test(pwd)) strengthScore -= 10; // Repeated characters
    if (/^[0-9]+$/.test(pwd)) strengthScore -= 20; // Only numbers
    if (/^[a-zA-Z]+$/.test(pwd)) strengthScore -= 10; // Only letters
    if (/^(password|123456|qwerty)/i.test(pwd)) strengthScore -= 30; // Common passwords

    strengthScore = Math.max(0, Math.min(100, strengthScore));
    setStrength(strengthScore);

    // Calculate crack time
    const chars = 26 + (/ [A-Z]/.test(pwd) ? 26 : 0) + (/[0-9]/.test(pwd) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(pwd) ? 32 : 0);
    const combinations = Math.pow(chars, pwd.length);
    const seconds = combinations / 1000000000; // Assuming 1 billion attempts per second

    let timeString = '';
    if (seconds < 1) timeString = 'Instantly';
    else if (seconds < 60) timeString = `${Math.round(seconds)} seconds`;
    else if (seconds < 3600) timeString = `${Math.round(seconds / 60)} minutes`;
    else if (seconds < 86400) timeString = `${Math.round(seconds / 3600)} hours`;
    else if (seconds < 31536000) timeString = `${Math.round(seconds / 86400)} days`;
    else timeString = `${Math.round(seconds / 31536000)} years`;

    setCrackTime(timeString);
  };

  const simulateAttacks = () => {
    const defended = attacks.filter(attack => strength >= attack.minStrength);
    setAttacksDefended(defended);

    if (defended.length > 0 && !currentAttack) {
      setCurrentAttack(defended[defended.length - 1]);
      setTimeout(() => setCurrentAttack(null), 2000);
    }
  };

  const startFreePlay = () => {
    setGameStarted(true);
    setChallengeMode(false);
    setPassword('');
    setScore(0);
  };

  const startChallenges = () => {
    setGameStarted(true);
    setChallengeMode(true);
    setCurrentChallenge(0);
    setPassword('');
    setScore(0);
  };

  const checkChallenge = () => {
    const challenge = challenges[currentChallenge];
    
    if (password.length >= challenge.minLength && strength >= challenge.minStrength) {
      const newScore = score + challenge.points;
      setScore(newScore);
      
      if (currentChallenge < challenges.length - 1) {
        setCurrentChallenge(currentChallenge + 1);
        setPassword('');
        return true;
      } else {
        finishGame(newScore);
        return true;
      }
    }
    return false;
  };

  const finishGame = async (finalScore) => {
    setGameOver(true);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);

    // Submit score to backend
    try {
      const token = localStorage.getItem('token') || user?.token;
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

      console.log('🎮 Submitting score:', {
        game: 'password_guardian',
        score: finalScore,
        challenges_completed: currentChallenge + 1
      });

      const response = await fetch(`${API_BASE_URL}/api/games/score/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          game_type: 'password_guardian',
          score: finalScore,
          correct_answers: currentChallenge + 1,
          total_questions: challenges.length,
          accuracy: ((currentChallenge + 1) / challenges.length) * 100
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Score submitted successfully!', data);
      } else {
        const errorData = await response.json();
        console.error('❌ Failed to submit score:', response.status, errorData);
        alert('Failed to save score. Make sure you have run database migrations!');
      }
    } catch (error) {
      console.error('❌ Error submitting score:', error);
      alert('Error saving score: ' + error.message);
    }
  };

  const getStrengthColor = () => {
    if (strength < 30) return 'danger';
    if (strength < 60) return 'warning';
    if (strength < 80) return 'info';
    return 'success';
  };

  const getStrengthLabel = () => {
    if (strength < 30) return 'Weak';
    if (strength < 60) return 'Fair';
    if (strength < 80) return 'Good';
    if (strength < 95) return 'Strong';
    return 'Unbreakable';
  };

  if (!gameStarted && !gameOver) {
    return (
      <Container className="password-guardian-container py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="game-intro-card border-0 shadow-lg">
              <Card.Body className="p-5 text-center">
                <div className="intro-icon mb-4">
                  <Shield size={80} className="text-success" />
                </div>
                <h1 className="display-4 fw-bold mb-3">Password Guardian Arena</h1>
                <p className="lead text-muted mb-4">
                  Build the ultimate password fortress! Watch in real-time as different 
                  attack methods try to break your password. Can you create an unbreakable defense?
                </p>

                <Row className="mb-4">
                  <Col md={6} className="mb-3">
                    <Card className="mode-card h-100" onClick={startFreePlay} style={{ cursor: 'pointer' }}>
                      <Card.Body className="text-center p-4">
                        <Unlock size={48} className="text-info mb-3" />
                        <h4>Free Play Mode</h4>
                        <p className="text-muted">
                          Experiment freely and see how different passwords defend against various attacks
                        </p>
                        <Button variant="info" className="mt-2">
                          Start Free Play
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Card className="mode-card h-100" onClick={startChallenges} style={{ cursor: 'pointer' }}>
                      <Card.Body className="text-center p-4">
                        <Trophy size={48} className="text-warning mb-3" />
                        <h4>Challenge Mode</h4>
                        <p className="text-muted">
                          Complete 4 challenges to prove you're a password guardian master
                        </p>
                        <Button variant="warning" className="mt-2">
                          Start Challenges
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                <Alert variant="info" className="text-start">
                  <h6 className="fw-bold">🛡️ Password Tips:</h6>
                  <ul className="mb-0">
                    <li>Use at least 12 characters</li>
                    <li>Mix uppercase, lowercase, numbers, and symbols</li>
                    <li>Avoid common words and patterns</li>
                    <li>Don't use personal information</li>
                  </ul>
                </Alert>

                <Button 
                  variant="outline-secondary" 
                  className="mt-3"
                  onClick={() => navigate('/games')}
                >
                  <ArrowLeft className="me-2" />
                  Back to Games
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  if (gameOver) {
    return (
      <Container className="password-guardian-container py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="results-card border-0 shadow-lg">
              <Card.Body className="p-5 text-center">
                <div className="results-icon mb-4">
                  <ShieldFillCheck size={80} className="text-success" />
                </div>
                <h1 className="display-3 fw-bold mb-2">{score}</h1>
                <p className="text-muted mb-4">Total Points</p>

                <Alert variant="success">
                  <Award className="me-2" />
                  <strong>Congratulations, Guardian!</strong> You've mastered the art of password security!
                </Alert>

                <div className="d-flex gap-3 justify-content-center flex-wrap mt-4">
                  <Button variant="primary" size="lg" onClick={startChallenges}>
                    <Lock className="me-2" />
                    Play Again
                  </Button>
                  <Button variant="outline-secondary" size="lg" onClick={() => navigate('/games')}>
                    <ArrowLeft className="me-2" />
                    Back to Games
                  </Button>
                  <Button variant="outline-info" size="lg" onClick={() => navigate('/games/leaderboard')}>
                    <Trophy className="me-2" />
                    View Leaderboard
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Modal show={showCelebration} centered backdrop={false} className="celebration-modal">
          <Modal.Body className="text-center p-5 bg-transparent border-0">
            <h1 className="display-1">🎉</h1>
            <h2 className="text-white fw-bold">Challenge Complete!</h2>
          </Modal.Body>
        </Modal>
      </Container>
    );
  }

  return (
    <Container className="password-guardian-container py-4">
      <Row>
        <Col lg={6} className="mb-4">
          <Card className="password-input-card shadow-lg border-0">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <Lock className="me-2" />
                {challengeMode ? `Challenge ${currentChallenge + 1}/${challenges.length}` : 'Password Creator'}
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              {challengeMode && (
                <Alert variant="info" className="mb-3">
                  <strong>{challenges[currentChallenge].title}</strong>
                  <p className="mb-0 small">{challenges[currentChallenge].requirement}</p>
                  <Badge bg="warning" className="mt-2">{challenges[currentChallenge].points} points</Badge>
                </Alert>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Enter Your Password</Form.Label>
                <Form.Control
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Type your password here..."
                  className="password-input"
                  autoFocus
                />
                <Form.Text className="text-muted">
                  {password.length} characters
                </Form.Text>
              </Form.Group>

              <div className="mb-3">
                <div className="d-flex justify-content-between mb-2">
                  <span className="fw-bold">Strength:</span>
                  <Badge bg={getStrengthColor()} className="px-3">
                    {getStrengthLabel()}
                  </Badge>
                </div>
                <ProgressBar 
                  now={strength} 
                  variant={getStrengthColor()}
                  className="password-strength-bar"
                  label={`${strength}%`}
                />
              </div>

              <Alert variant={strength >= 80 ? 'success' : 'warning'}>
                <Clock className="me-2" />
                <strong>Time to Crack:</strong> {crackTime}
              </Alert>

              {challengeMode && (
                <Button 
                  variant="success" 
                  className="w-100 mt-3"
                  onClick={checkChallenge}
                  disabled={strength < challenges[currentChallenge].minStrength || password.length < challenges[currentChallenge].minLength}
                >
                  Complete Challenge
                </Button>
              )}

              {challengeMode && (
                <div className="mt-3 text-center">
                  <small className="text-muted">Score: {score}</small>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="attacks-card shadow-lg border-0">
            <Card.Header className="bg-danger text-white">
              <h5 className="mb-0">
                <Shield className="me-2" />
                Attack Defense Status
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              <p className="text-muted mb-4">
                Your password must be strong enough to defend against these attacks:
              </p>

              {attacks.map((attack, index) => {
                const isDefended = strength >= attack.minStrength;
                const AttackIcon = typeof attack.icon === 'string' ? null : attack.icon;
                
                return (
                  <div key={index} className={`attack-item mb-3 ${isDefended ? 'defended' : 'vulnerable'}`}>
                    <div className="d-flex align-items-center">
                      <div className="attack-icon me-3">
                        {AttackIcon ? <AttackIcon size={32} /> : <span style={{fontSize: '32px'}}>{attack.icon}</span>}
                      </div>
                      <div className="flex-grow-1">
                        <h6 className="mb-1">{attack.name}</h6>
                        <small className="text-muted">{attack.description}</small>
                      </div>
                      <div>
                        {isDefended ? (
                          <ShieldFillCheck size={32} className="text-success" />
                        ) : (
                          <ShieldFillX size={32} className="text-danger" />
                        )}
                      </div>
                    </div>
                    {isDefended && (
                      <ProgressBar 
                        now={100} 
                        variant="success" 
                        className="mt-2" 
                        style={{ height: '4px' }}
                        animated
                      />
                    )}
                  </div>
                );
              })}

              <div className="mt-4 text-center">
                <Badge bg="primary" className="p-2">
                  {attacksDefended.length} / {attacks.length} Attacks Defended
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {currentAttack && (
        <Alert variant="success" className="attack-notification">
          <ShieldFillCheck className="me-2" />
          <strong>Defense Successful!</strong> Blocked {currentAttack.name}!
        </Alert>
      )}
    </Container>
  );
};

export default PasswordGuardian;

