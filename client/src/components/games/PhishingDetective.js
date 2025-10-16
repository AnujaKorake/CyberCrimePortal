import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, ProgressBar, Alert, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { 
  Search, CheckCircle, XCircle, Trophy, Clock, 
  Fire, Star, ArrowLeft, Award, PlayCircle
} from 'react-bootstrap-icons';
import './PhishingDetective.css';

const PhishingDetective = ({ user }) => {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [bonusPoints, setBonusPoints] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  // Email scenarios
  const emailScenarios = [
    {
      id: 1,
      subject: "URGENT: Verify Your Account Now!",
      from: "security@paypa1-verification.com",
      body: "Dear valued customer, We've detected suspicious activity on your account. Click here immediately to verify your identity or your account will be suspended within 24 hours. http://paypal-secure-login.tk/verify",
      isPhishing: true,
      redFlags: [
        "Suspicious sender domain (paypa1 instead of paypal)",
        "Creates urgency and fear",
        "Suspicious link domain (.tk)",
        "Generic greeting",
        "Threatens account suspension"
      ],
      explanation: "This is a classic phishing email. The sender email has a typo (paypa1), uses scare tactics, and the link goes to a suspicious domain."
    },
    {
      id: 2,
      subject: "Monthly Statement - December 2024",
      from: "statements@chase.com",
      body: "Hello John Smith, Your monthly credit card statement is now available. Login to view your statement and recent transactions. Thank you for being a Chase customer.",
      isPhishing: false,
      redFlags: [],
      explanation: "This appears to be a legitimate email. It has a proper sender domain, uses your actual name, and doesn't pressure you to click suspicious links."
    },
    {
      id: 3,
      subject: "You've Won $1,000,000!",
      from: "lottery-winner@gmail.com",
      body: "Congratulations!!! You have been randomly selected as a winner in our international lottery. To claim your $1,000,000 prize, please send your bank details and $500 processing fee to lottery.claims@yahoo.com",
      isPhishing: true,
      redFlags: [
        "Too good to be true offer",
        "Using free email services (gmail, yahoo)",
        "Asks for bank details",
        "Requests payment to receive prize",
        "Multiple exclamation marks",
        "You didn't enter any lottery"
      ],
      explanation: "Classic lottery scam. Legitimate lotteries never ask you to pay to receive winnings, and they don't use free email services."
    },
    {
      id: 4,
      subject: "Re: Project Update",
      from: "sarah.johnson@yourcompany.com",
      body: "Hi Team, Please find attached the latest project timeline. Let's discuss in tomorrow's meeting. Best regards, Sarah",
      isPhishing: false,
      redFlags: [],
      explanation: "This is a normal work email from a colleague with a company domain, discussing regular work topics."
    },
    {
      id: 5,
      subject: "Your package could not be delivered",
      from: "deliveries@fedx-express.com",
      body: "We attempted to deliver your package but no one was home. Click here to reschedule: http://fedex-redelivery.xyz/track?id=12345. Please update your delivery preferences.",
      isPhishing: true,
      redFlags: [
        "Misspelled company name (fedx instead of fedex)",
        "Suspicious domain (.xyz)",
        "You're not expecting a package",
        "Generic message without tracking number in email",
        "Pressures immediate action"
      ],
      explanation: "Phishing attempt using a fake delivery notification. The domain is suspicious and contains typos."
    },
    {
      id: 6,
      subject: "IT Security Alert: Password Update Required",
      from: "it.support@company-security.net",
      body: "ATTENTION: All employees must update their passwords immediately. Click this link to update: http://employee-portal-login.ru/reset. Failure to comply will result in account lockout.",
      isPhishing: true,
      redFlags: [
        "Not from company's actual domain",
        "Creates false urgency",
        "Suspicious foreign domain (.ru)",
        "Threatens consequences",
        "Legitimate IT would use company portal"
      ],
      explanation: "Phishing email impersonating IT department. Real IT departments use official company domains and proper channels."
    },
    {
      id: 7,
      subject: "Invoice #INV-2024-4531",
      from: "billing@adobe.com",
      body: "Thank you for your Adobe Creative Cloud subscription renewal. Your invoice for $52.99 is attached. If you have questions, please contact support through your Adobe account.",
      isPhishing: false,
      redFlags: [],
      explanation: "Legitimate invoice email from Adobe's official domain, with proper formatting and directing you to official support channels."
    },
    {
      id: 8,
      subject: "Your Amazon order has been canceled",
      from: "no-reply@amaz0n.com",
      body: "Your order #23456789 has been canceled due to payment issues. To restore your order and avoid losing your items, please update your payment method here: http://amazon-account-restore.com",
      isPhishing: true,
      redFlags: [
        "Zero instead of 'o' in amazon (amaz0n)",
        "Suspicious domain not owned by Amazon",
        "Creates panic about losing order",
        "Pressures immediate action",
        "No order details provided"
      ],
      explanation: "Phishing scam using fake Amazon branding. The sender has a zero instead of 'o', and the link goes to a non-Amazon site."
    },
    {
      id: 9,
      subject: "Team Lunch Tomorrow",
      from: "mike.chen@yourcompany.com",
      body: "Hey everyone, Let's grab lunch at Mario's Pizza at 12:30 tomorrow. Reply if you can make it! - Mike",
      isPhishing: false,
      redFlags: [],
      explanation: "Normal internal email from a coworker about a team lunch. Official company domain and casual workplace communication."
    },
    {
      id: 10,
      subject: "FINAL NOTICE: Tax Refund Waiting",
      from: "irs.refunds@irs-treasury.us",
      body: "You have an unclaimed tax refund of $847.50. This is your FINAL NOTICE. Click here to claim before it expires: http://irs-refund-portal.com/claim?ssn=verify. You must provide your SSN and bank routing number.",
      isPhishing: true,
      redFlags: [
        "IRS uses official .gov domain, not .us",
        "IRS doesn't send refund notifications via email",
        "Creates false urgency with 'FINAL NOTICE'",
        "Asks for SSN and bank details via email",
        "Suspicious third-party domain"
      ],
      explanation: "IRS phishing scam. The real IRS never contacts people via email about refunds and would never ask for SSN via email."
    }
  ];

  useEffect(() => {
    let timer;
    if (gameStarted && !gameOver && timeLeft > 0 && !showFeedback) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && !showFeedback) {
      handleAnswer(null); // Time ran out
    }
    return () => clearTimeout(timer);
  }, [timeLeft, gameStarted, gameOver, showFeedback]);

  const startGame = () => {
    setGameStarted(true);
    setCurrentQuestion(0);
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setGameOver(false);
    setAnswers([]);
    setBonusPoints(0);
  };

  const handleAnswer = (answer) => {
    const currentEmail = emailScenarios[currentQuestion];
    const isCorrect = answer === currentEmail.isPhishing;
    
    let points = 0;
    let bonus = 0;

    if (isCorrect) {
      points = 100;
      
      // Time bonus (up to 50 points)
      if (timeLeft > 20) bonus += 50;
      else if (timeLeft > 10) bonus += 30;
      else if (timeLeft > 5) bonus += 10;
      
      // Streak bonus
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak >= 3) bonus += 25 * newStreak;
      
      setBonusPoints(bonus);
      setScore(score + points + bonus);
    } else {
      setStreak(0);
      setBonusPoints(0);
    }

    setSelectedAnswer(answer);
    setShowFeedback(true);
    setAnswers([...answers, { question: currentQuestion, correct: isCorrect, points: points + bonus }]);
  };

  const nextQuestion = () => {
    if (currentQuestion < emailScenarios.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setTimeLeft(30);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      finishGame();
    }
  };

  const finishGame = async () => {
    setGameOver(true);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);

    // Submit score to backend
    try {
      const token = localStorage.getItem('token') || user?.token;
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

      const correctAnswers = answers.filter(a => a.correct).length + (selectedAnswer === emailScenarios[currentQuestion].isPhishing ? 1 : 0);
      
      console.log('🎮 Submitting score:', {
        game: 'phishing_detective',
        score: score,
        correct: correctAnswers
      });

      const response = await fetch(`${API_BASE_URL}/api/games/score/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          game_type: 'phishing_detective',
          score: score,
          correct_answers: correctAnswers,
          total_questions: emailScenarios.length,
          accuracy: (correctAnswers / emailScenarios.length) * 100,
          streak: streak,
          bonus_points: bonusPoints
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

  const currentEmail = emailScenarios[currentQuestion];
  const progress = ((currentQuestion + 1) / emailScenarios.length) * 100;

  if (!gameStarted && !gameOver) {
    return (
      <Container className="phishing-detective-container py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="game-intro-card border-0 shadow-lg">
              <Card.Body className="p-5 text-center">
                <div className="intro-icon mb-4">
                  <Search size={80} className="text-primary" />
                </div>
                <h1 className="display-4 fw-bold mb-3">Phishing Detective Challenge</h1>
                <p className="lead text-muted mb-4">
                  Test your skills at identifying phishing emails! You'll see 10 email scenarios - 
                  some are safe, others are dangerous phishing attempts. Can you spot the difference?
                </p>

                <Row className="mb-4">
                  <Col md={4} className="mb-3">
                    <div className="feature-box">
                      <Clock size={32} className="text-info mb-2" />
                      <h5>30 Seconds</h5>
                      <p className="text-muted small">Per email</p>
                    </div>
                  </Col>
                  <Col md={4} className="mb-3">
                    <div className="feature-box">
                      <Trophy size={32} className="text-warning mb-2" />
                      <h5>100 Points</h5>
                      <p className="text-muted small">Per correct answer</p>
                    </div>
                  </Col>
                  <Col md={4} className="mb-3">
                    <div className="feature-box">
                      <Fire size={32} className="text-danger mb-2" />
                      <h5>Streak Bonus</h5>
                      <p className="text-muted small">Get combos!</p>
                    </div>
                  </Col>
                </Row>

                <Alert variant="info" className="text-start">
                  <h6 className="fw-bold">🎯 How to Play:</h6>
                  <ul className="mb-0">
                    <li>Read each email carefully</li>
                    <li>Decide if it's <strong>PHISHING</strong> or <strong>SAFE</strong></li>
                    <li>Faster correct answers = more bonus points!</li>
                    <li>Build streaks for massive bonuses</li>
                  </ul>
                </Alert>

                <Button 
                  variant="primary" 
                  size="lg" 
                  className="mt-3 px-5 py-3"
                  onClick={startGame}
                >
                  <Search className="me-2" />
                  Start Detective Work!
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
    const correctCount = answers.filter(a => a.correct).length;
    const accuracy = ((correctCount / emailScenarios.length) * 100).toFixed(0);
    const maxStreak = Math.max(...answers.map((_, idx) => {
      let s = 0;
      for (let i = idx; i < answers.length && answers[i].correct; i++) s++;
      return s;
    }), 0);

    return (
      <Container className="phishing-detective-container py-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="results-card border-0 shadow-lg">
              <Card.Body className="p-5 text-center">
                <div className="results-icon mb-4">
                  <Trophy size={80} className="text-warning" />
                </div>
                <h1 className="display-3 fw-bold mb-2">{score}</h1>
                <p className="text-muted mb-4">Total Points</p>

                <Row className="mb-4">
                  <Col md={4} className="mb-3">
                    <Card className="stat-card bg-success text-white">
                      <Card.Body>
                        <CheckCircle size={32} className="mb-2" />
                        <h3>{correctCount}/{emailScenarios.length}</h3>
                        <small>Correct Answers</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={4} className="mb-3">
                    <Card className="stat-card bg-info text-white">
                      <Card.Body>
                        <Star size={32} className="mb-2" />
                        <h3>{accuracy}%</h3>
                        <small>Accuracy</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={4} className="mb-3">
                    <Card className="stat-card bg-danger text-white">
                      <Card.Body>
                        <Fire size={32} className="mb-2" />
                        <h3>{maxStreak}</h3>
                        <small>Best Streak</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {accuracy >= 80 && (
                  <Alert variant="success">
                    <Award className="me-2" />
                    <strong>Excellent Work, Detective!</strong> You have a sharp eye for phishing!
                  </Alert>
                )}

                {accuracy >= 50 && accuracy < 80 && (
                  <Alert variant="info">
                    <strong>Good Job!</strong> You're getting better at spotting threats. Keep practicing!
                  </Alert>
                )}

                {accuracy < 50 && (
                  <Alert variant="warning">
                    <strong>Keep Learning!</strong> Review the red flags and try again to improve your skills.
                  </Alert>
                )}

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
            <h1 className="display-1">🎉</h1>
            <h2 className="text-white fw-bold">Game Complete!</h2>
          </Modal.Body>
        </Modal>
      </Container>
    );
  }

  return (
    <Container className="phishing-detective-container py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h4 className="mb-1">Question {currentQuestion + 1} of {emailScenarios.length}</h4>
              <ProgressBar now={progress} className="progress-thin" style={{ width: '200px' }} />
            </div>
            <div className="text-end">
              <div className="mb-2">
                <Badge bg="primary" className="me-2 p-2">
                  <Trophy className="me-1" />
                  Score: {score}
                </Badge>
                {streak > 0 && (
                  <Badge bg="danger" className="p-2">
                    <Fire className="me-1" />
                    Streak: {streak}
                  </Badge>
                )}
              </div>
              <div className={`timer ${timeLeft <= 5 ? 'timer-danger' : timeLeft <= 10 ? 'timer-warning' : ''}`}>
                <Clock className="me-1" />
                {timeLeft}s
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Email Card */}
      <Row className="justify-content-center">
        <Col lg={10}>
          <Card className="email-card shadow-lg border-0">
            <Card.Header className="bg-light border-bottom">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small mb-1">From:</div>
                  <div className="fw-bold">{currentEmail.from}</div>
                </div>
                <Badge bg="secondary">Email</Badge>
              </div>
              <div className="mt-2">
                <div className="text-muted small mb-1">Subject:</div>
                <h5 className="mb-0">{currentEmail.subject}</h5>
              </div>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="email-body">
                {currentEmail.body}
              </div>
            </Card.Body>
          </Card>

          {/* Answer Buttons */}
          {!showFeedback && (
            <Row className="mt-4">
              <Col md={6} className="mb-3">
                <Button
                  variant="danger"
                  size="lg"
                  className="w-100 py-4 answer-btn"
                  onClick={() => handleAnswer(true)}
                >
                  <XCircle size={32} className="mb-2 d-block mx-auto" />
                  <h5>PHISHING</h5>
                  <small>This email is suspicious</small>
                </Button>
              </Col>
              <Col md={6} className="mb-3">
                <Button
                  variant="success"
                  size="lg"
                  className="w-100 py-4 answer-btn"
                  onClick={() => handleAnswer(false)}
                >
                  <CheckCircle size={32} className="mb-2 d-block mx-auto" />
                  <h5>SAFE</h5>
                  <small>This email is legitimate</small>
                </Button>
              </Col>
            </Row>
          )}

          {/* Feedback */}
          {showFeedback && (
            <Card className={`mt-4 feedback-card ${selectedAnswer === currentEmail.isPhishing ? 'correct' : 'incorrect'}`}>
              <Card.Body className="p-4">
                <h4 className="mb-3">
                  {selectedAnswer === currentEmail.isPhishing ? (
                    <>
                      <CheckCircle className="me-2 text-success" size={32} />
                      Correct! {bonusPoints > 0 && `+${bonusPoints} Bonus!`}
                    </>
                  ) : (
                    <>
                      <XCircle className="me-2 text-danger" size={32} />
                      Incorrect
                    </>
                  )}
                </h4>
                
                <Alert variant={currentEmail.isPhishing ? 'danger' : 'success'}>
                  <strong>This email is {currentEmail.isPhishing ? 'PHISHING' : 'SAFE'}</strong>
                </Alert>

                <p className="mb-3">{currentEmail.explanation}</p>

                {currentEmail.redFlags.length > 0 && (
                  <>
                    <h6 className="fw-bold text-danger">🚩 Red Flags:</h6>
                    <ul>
                      {currentEmail.redFlags.map((flag, idx) => (
                        <li key={idx}>{flag}</li>
                      ))}
                    </ul>
                  </>
                )}

                <Button 
                  variant="primary" 
                  className="mt-3"
                  onClick={nextQuestion}
                >
                  {currentQuestion < emailScenarios.length - 1 ? 'Next Email' : 'See Results'}
                </Button>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default PhishingDetective;

