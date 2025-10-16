import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, ProgressBar, Alert, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { 
  PlayCircle, Heart, HeartFill, Trophy, Star, 
  ArrowLeft, Award, ExclamationTriangle, CheckCircle
} from 'react-bootstrap-icons';
import './ScenarioSurvivor.css';

const ScenarioSurvivor = ({ user }) => {
  const navigate = useNavigate();
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentScenario, setCurrentScenario] = useState(0);
  const [securityHealth, setSecurityHealth] = useState(100);
  const [score, setScore] = useState(0);
  const [decisions, setDecisions] = useState([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [endingType, setEndingType] = useState('');

  const scenarios = [
    {
      id: 1,
      title: 'The Coffee Shop Trap',
      situation: 'You\'re at a coffee shop and need to check your bank account. The shop offers free public WiFi with no password.',
      image: '☕',
      choices: [
        {
          text: 'Connect to public WiFi and check your bank account',
          safe: false,
          damage: 30,
          feedback: 'Dangerous! Public WiFi is not secure. Hackers can intercept your data and steal your banking credentials.',
          advice: 'Always use a VPN on public WiFi, or use your mobile data for sensitive transactions.'
        },
        {
          text: 'Use your mobile data instead',
          safe: true,
          points: 100,
          feedback: 'Excellent choice! Using your mobile data keeps your banking information secure and encrypted.',
          advice: 'Mobile data is much safer than public WiFi for sensitive activities.'
        },
        {
          text: 'Wait until you get home',
          safe: true,
          points: 100,
          feedback: 'Smart decision! Waiting for a secure connection is always the safest option.',
          advice: 'If it\'s not urgent, always wait for a trusted network.'
        }
      ]
    },
    {
      id: 2,
      title: 'The Suspicious Phone Call',
      situation: 'You receive a call from someone claiming to be from your bank\'s fraud department. They say there\'s suspicious activity and need to verify your account by confirming your card number and CVV.',
      image: '📞',
      choices: [
        {
          text: 'Provide the information they\'re asking for',
          safe: false,
          damage: 40,
          feedback: 'Critical mistake! Banks NEVER ask for your full card number, CVV, or PIN over the phone.',
          advice: 'Hang up and call your bank using the official number on their website or your card.'
        },
        {
          text: 'Hang up and call your bank directly using the number on their website',
          safe: true,
          points: 150,
          feedback: 'Perfect response! This is exactly what you should do. Always verify by calling the official number yourself.',
          advice: 'Never trust caller ID - it can be spoofed by scammers.'
        },
        {
          text: 'Ask them to send an email confirmation first',
          safe: false,
          damage: 20,
          feedback: 'Better than giving information directly, but still risky. Emails can also be spoofed.',
          advice: 'Instead of asking for email, hang up and call the bank directly.'
        }
      ]
    },
    {
      id: 3,
      title: 'The USB Drive Mystery',
      situation: 'You find a USB drive in your office parking lot labeled "Confidential - Employee Salaries 2024". You\'re curious about what\'s on it.',
      image: '💾',
      choices: [
        {
          text: 'Plug it into your work computer to see what\'s on it',
          safe: false,
          damage: 50,
          feedback: 'Very dangerous! This is a common attack method. The USB could contain malware that infects your entire company network.',
          advice: 'Never plug unknown USB drives into any computer, especially work devices.'
        },
        {
          text: 'Turn it in to your IT security team',
          safe: true,
          points: 200,
          feedback: 'Excellent! This is the correct procedure. IT security can safely examine it in an isolated environment.',
          advice: 'Unknown USB drives are a major security threat. Always report them.'
        },
        {
          text: 'Throw it away and forget about it',
          safe: true,
          points: 100,
          feedback: 'Good decision! While reporting it to IT is better, disposing of it safely is also acceptable.',
          advice: 'If you can\'t report it, safe disposal is better than risking infection.'
        }
      ]
    },
    {
      id: 4,
      title: 'The Too-Good-To-Be-True Deal',
      situation: 'You receive an email saying you\'ve won a brand new iPhone 15 Pro from a contest you don\'t remember entering. All you need to do is click a link and provide your shipping address and credit card for "$1 verification."',
      image: '📱',
      choices: [
        {
          text: 'Click the link and provide the requested information',
          safe: false,
          damage: 35,
          feedback: 'Classic scam! If you don\'t remember entering, you didn\'t win. The "verification" charge will become much more.',
          advice: 'If an offer seems too good to be true, it probably is. Delete these emails.'
        },
        {
          text: 'Reply to the email asking for more details',
          safe: false,
          damage: 15,
          feedback: 'Risky! Replying confirms your email is active, leading to more scam attempts.',
          advice: 'Never engage with suspicious emails. Just delete them.'
        },
        {
          text: 'Delete the email and mark it as spam',
          safe: true,
          points: 125,
          feedback: 'Perfect! This is exactly what you should do with unsolicited prize notifications.',
          advice: 'Legitimate prizes don\'t require payment information for "verification."'
        }
      ]
    },
    {
      id: 5,
      title: 'The Urgent Software Update',
      situation: 'A pop-up appears on your screen saying "URGENT: Your Windows Defender is out of date! Click here to update immediately or your computer is at risk!" The pop-up appeared while browsing a website.',
      image: '⚠️',
      choices: [
        {
          text: 'Click the update button in the pop-up',
          safe: false,
          damage: 45,
          feedback: 'Dangerous! This is a fake alert designed to trick you into installing malware.',
          advice: 'Real system updates never come from web browser pop-ups.'
        },
        {
          text: 'Close the browser and check Windows Update through Settings',
          safe: true,
          points: 175,
          feedback: 'Excellent! This is the correct way to handle suspicious update alerts. Always verify through official channels.',
          advice: 'Only install updates through official system settings or from the software vendor\'s official website.'
        },
        {
          text: 'Call the phone number shown in the pop-up for "tech support"',
          safe: false,
          damage: 40,
          feedback: 'Very risky! These are often scam numbers leading to fake tech support that will charge you or install malware.',
          advice: 'Never call numbers from pop-up warnings. They\'re almost always scams.'
        }
      ]
    }
  ];

  const startGame = () => {
    setGameStarted(true);
    setCurrentScenario(0);
    setSecurityHealth(100);
    setScore(0);
    setDecisions([]);
    setGameOver(false);
  };

  const handleChoice = (choice) => {
    const newDecisions = [...decisions, { scenario: currentScenario, safe: choice.safe }];
    setDecisions(newDecisions);

    if (choice.safe) {
      setScore(score + choice.points);
    } else {
      const newHealth = Math.max(0, securityHealth - choice.damage);
      setSecurityHealth(newHealth);
      
      if (newHealth === 0) {
        setEndingType('compromised');
        finishGame(newDecisions, score);
        return;
      }
    }

    setCurrentFeedback(choice);
    setShowFeedback(true);
  };

  const nextScenario = () => {
    setShowFeedback(false);
    setCurrentFeedback(null);

    if (currentScenario < scenarios.length - 1) {
      setCurrentScenario(currentScenario + 1);
    } else {
      determineEnding();
    }
  };

  const determineEnding = () => {
    const safeChoices = decisions.filter(d => d.safe).length;
    const totalScenarios = scenarios.length;

    if (securityHealth === 100) {
      setEndingType('perfect');
    } else if (securityHealth >= 70) {
      setEndingType('safe');
    } else {
      setEndingType('lucky');
    }

    finishGame(decisions, score);
  };

  const finishGame = async (finalDecisions, finalScore) => {
    setGameOver(true);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);

    // Submit score to backend
    try {
      const token = localStorage.getItem('token') || user?.token;
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

      const safeCount = finalDecisions.filter(d => d.safe).length;

      console.log('🎮 Submitting score:', {
        game: 'scenario_survivor',
        score: finalScore,
        safe_choices: safeCount
      });

      const response = await fetch(`${API_BASE_URL}/api/games/score/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          game_type: 'scenario_survivor',
          score: finalScore,
          correct_answers: safeCount,
          total_questions: scenarios.length,
          accuracy: (safeCount / scenarios.length) * 100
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

  const getHealthColor = () => {
    if (securityHealth >= 70) return 'success';
    if (securityHealth >= 40) return 'warning';
    return 'danger';
  };

  const getEndingMessage = () => {
    switch (endingType) {
      case 'perfect':
        return {
          title: '🏆 Cyber Safe Expert!',
          message: 'Perfect run! You made all the right decisions and maintained 100% security. You\'re a true cyber survivor!',
          variant: 'success'
        };
      case 'safe':
        return {
          title: '🛡️ Cyber Savvy Survivor!',
          message: 'Great job! You made mostly safe choices and survived the cyber threats. Keep learning and you\'ll be perfect next time!',
          variant: 'info'
        };
      case 'lucky':
        return {
          title: '⚠️ Lucky Escape!',
          message: 'You survived, but just barely! Review the scenarios to learn better practices. You\'re vulnerable to attacks.',
          variant: 'warning'
        };
      case 'compromised':
        return {
          title: '❌ System Compromised!',
          message: 'Your security dropped to zero! Too many risky decisions led to a security breach. Learn from the feedback and try again!',
          variant: 'danger'
        };
      default:
        return { title: '', message: '', variant: 'secondary' };
    }
  };

  if (!gameStarted && !gameOver) {
    return (
      <Container className="scenario-survivor-container py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="game-intro-card border-0 shadow-lg">
              <Card.Body className="p-5 text-center">
                <div className="intro-icon mb-4">
                  <PlayCircle size={80} className="text-info" />
                </div>
                <h1 className="display-4 fw-bold mb-3">Cyber Scenario Survivor</h1>
                <p className="lead text-muted mb-4">
                  Face real-world cybersecurity scenarios and make the right choices to survive! 
                  Each decision affects your security health. Can you make it through all scenarios safely?
                </p>

                <Row className="mb-4">
                  <Col md={4} className="mb-3">
                    <div className="feature-box">
                      <Heart size={32} className="text-danger mb-2" />
                      <h5>Security Health</h5>
                      <p className="text-muted small">Don't let it hit zero!</p>
                    </div>
                  </Col>
                  <Col md={4} className="mb-3">
                    <div className="feature-box">
                      <Trophy size={32} className="text-warning mb-2" />
                      <h5>Score Points</h5>
                      <p className="text-muted small">Make safe choices</p>
                    </div>
                  </Col>
                  <Col md={4} className="mb-3">
                    <div className="feature-box">
                      <Star size={32} className="text-info mb-2" />
                      <h5>Learn & Survive</h5>
                      <p className="text-muted small">Get instant feedback</p>
                    </div>
                  </Col>
                </Row>

                <Alert variant="warning" className="text-start">
                  <ExclamationTriangle className="me-2" />
                  <strong>Warning:</strong> Wrong choices will damage your security health. If it reaches zero, your system is compromised and the game ends!
                </Alert>

                <Button 
                  variant="primary" 
                  size="lg" 
                  className="mt-3 px-5 py-3"
                  onClick={startGame}
                >
                  <PlayCircle className="me-2" />
                  Start Adventure!
                </Button>
                <br />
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
    const ending = getEndingMessage();
    const safeChoices = decisions.filter(d => d.safe).length;

    return (
      <Container className="scenario-survivor-container py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="results-card border-0 shadow-lg">
              <Card.Body className="p-5 text-center">
                <h1 className="display-4 mb-3">{ending.title}</h1>
                
                <Alert variant={ending.variant} className="mb-4">
                  {ending.message}
                </Alert>

                <Row className="mb-4">
                  <Col md={4} className="mb-3">
                    <Card className="stat-card bg-primary text-white">
                      <Card.Body>
                        <Trophy size={32} className="mb-2" />
                        <h3>{score}</h3>
                        <small>Total Score</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={4} className="mb-3">
                    <Card className="stat-card bg-success text-white">
                      <Card.Body>
                        <CheckCircle size={32} className="mb-2" />
                        <h3>{safeChoices}/{scenarios.length}</h3>
                        <small>Safe Choices</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={4} className="mb-3">
                    <Card className={`stat-card bg-${getHealthColor()} text-white`}>
                      <Card.Body>
                        <HeartFill size={32} className="mb-2" />
                        <h3>{securityHealth}%</h3>
                        <small>Final Health</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                <div className="d-flex gap-3 justify-content-center flex-wrap mt-4">
                  <Button variant="primary" size="lg" onClick={startGame}>
                    <PlayCircle className="me-2" />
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
            <h1 className="display-1">{endingType === 'perfect' ? '🏆' : endingType === 'compromised' ? '💥' : '🎉'}</h1>
            <h2 className="text-white fw-bold">Game Complete!</h2>
          </Modal.Body>
        </Modal>
      </Container>
    );
  }

  const scenario = scenarios[currentScenario];
  const progress = ((currentScenario + 1) / scenarios.length) * 100;

  return (
    <Container className="scenario-survivor-container py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h4 className="mb-1">Scenario {currentScenario + 1} of {scenarios.length}</h4>
              <ProgressBar now={progress} className="progress-thin" style={{ width: '250px' }} />
            </div>
            <div className="text-end">
              <Badge bg="primary" className="me-2 p-2">
                <Trophy className="me-1" />
                Score: {score}
              </Badge>
              <Badge bg={getHealthColor()} className="p-2">
                <HeartFill className="me-1" />
                Health: {securityHealth}%
              </Badge>
            </div>
          </div>
        </Col>
      </Row>

      {/* Scenario Card */}
      <Row className="justify-content-center">
        <Col lg={10}>
          <Card className="scenario-card shadow-lg border-0">
            <Card.Body className="p-5 text-center">
              <div className="scenario-icon mb-4">
                <span style={{ fontSize: '80px' }}>{scenario.image}</span>
              </div>
              <h2 className="mb-4">{scenario.title}</h2>
              <p className="lead mb-4">{scenario.situation}</p>

              {!showFeedback && (
                <div className="choices-container">
                  <h5 className="mb-3 text-muted">What do you do?</h5>
                  <Row>
                    {scenario.choices.map((choice, index) => (
                      <Col key={index} md={12} className="mb-3">
                        <Button
                          variant="outline-primary"
                          size="lg"
                          className="choice-btn w-100 text-start"
                          onClick={() => handleChoice(choice)}
                        >
                          <span className="choice-letter">{String.fromCharCode(65 + index)}.</span>
                          {choice.text}
                        </Button>
                      </Col>
                    ))}
                  </Row>
                </div>
              )}

              {showFeedback && currentFeedback && (
                <Card className={`feedback-card mt-4 ${currentFeedback.safe ? 'safe' : 'unsafe'}`}>
                  <Card.Body className="p-4">
                    <h4 className="mb-3">
                      {currentFeedback.safe ? (
                        <>
                          <CheckCircle className="me-2 text-success" size={32} />
                          Safe Choice! +{currentFeedback.points} points
                        </>
                      ) : (
                        <>
                          <ExclamationTriangle className="me-2 text-danger" size={32} />
                          Risky Choice! -{currentFeedback.damage}% security
                        </>
                      )}
                    </h4>
                    
                    <Alert variant={currentFeedback.safe ? 'success' : 'danger'}>
                      {currentFeedback.feedback}
                    </Alert>

                    <div className="advice-box">
                      <h6 className="fw-bold">💡 Pro Tip:</h6>
                      <p className="mb-0">{currentFeedback.advice}</p>
                    </div>

                    <Button 
                      variant="primary" 
                      className="mt-4"
                      onClick={nextScenario}
                    >
                      {currentScenario < scenarios.length - 1 ? 'Next Scenario' : 'See Final Results'}
                    </Button>
                  </Card.Body>
                </Card>
              )}
            </Card.Body>
          </Card>

          {/* Health Bar */}
          <Card className="mt-3 border-0 shadow">
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span className="fw-bold">Security Health</span>
                <span className={`text-${getHealthColor()}`}>{securityHealth}%</span>
              </div>
              <ProgressBar 
                now={securityHealth} 
                variant={getHealthColor()}
                className="health-bar"
                striped
                animated={securityHealth < 40}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ScenarioSurvivor;

