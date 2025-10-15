
import CategoryIcon from '@mui/icons-material/Category';
import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Spinner, Badge, Button, 
  Modal, Carousel, ProgressBar, Alert 
} from 'react-bootstrap';
import { 
   ShieldCheck, Clock, Bookmark, BookmarkFill, 
   EyeSlash, ArrowRight, Search, Filter,
   Award, GraphUp, CheckCircle, People, Lock
 } from 'react-bootstrap-icons';
// import { awarenessAPI } from '../services/api';

const Awareness = () => {
  const [content, setContent] = useState([]);
  const [filteredContent, setFilteredContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [bookmarkedItems, setBookmarkedItems] = useState([]);
  const [progress, setProgress] = useState(0);
  const [completedItems, setCompletedItems] = useState([]);

  // Categories with icons and colors
  const categories = [
    { id: 'All', name: 'All Topics', icon: ShieldCheck, color: 'primary' },
    { id: 'Security Basics', name: 'Security Basics', icon: Lock, color: 'success' },
    { id: 'Advanced Security', name: 'Advanced Security', icon: Award, color: 'warning' },
    { id: 'Threats', name: 'Cyber Threats', icon: GraphUp, color: 'danger' },
    { id: 'Best Practices', name: 'Best Practices', icon: CheckCircle, color: 'info' },
    { id: 'Device Security', name: 'Device Security', icon: People, color: 'secondary' }
  ];

  useEffect(() => {
    const fetchAwarenessContent = async () => {
      try {
        // In a real app, this would call the API
        // const response = await awarenessAPI.getAll();
        // setContent(response.data);
        
        // Mock data with more details
        const mockData = [
          {
            id: 1,
            title: 'Phishing Attacks',
            content: 'Learn how to identify and avoid phishing attempts that try to steal your personal information.',
            detailedContent: `
              <h4>What is Phishing?</h4>
              <p>Phishing is a cybercrime in which targets are contacted by email, telephone, or text message by someone posing as a legitimate institution to lure individuals into providing sensitive data.</p>
              
              <h4>How to Identify Phishing Attempts:</h4>
              <ul>
                <li>Urgent or threatening language</li>
                <li>Requests for personal information</li>
                <li>Unexpected emails or messages</li>
                <li>Spelling and grammar mistakes</li>
                <li>Suspicious links or attachments</li>
              </ul>
              
              <h4>Protection Measures:</h4>
              <ul>
                <li>Verify sender email addresses</li>
                <li>Hover over links before clicking</li>
                <li>Use multi-factor authentication</li>
                <li>Keep software updated</li>
                <li>Report suspicious emails to your IT department</li>
              </ul>
            `,
            category: 'Threats',
            readTime: '5 min',
            difficulty: 'Beginner',
            lastUpdated: '2023-10-15',
            completed: false,
            stats: { attacksUp: 65, reported: 42 }
          },
          {
            id: 2,
            title: 'Strong Password Creation',
            content: 'Discover best practices for creating and managing strong, unique passwords for all your accounts.',
            detailedContent: `
              <h4>Why Strong Passwords Matter</h4>
              <p>Weak passwords are one of the easiest ways for attackers to gain access to your accounts and personal information.</p>
              
              <h4>Password Best Practices:</h4>
              <ul>
                <li>Use at least 12 characters</li>
                <li>Include uppercase and lowercase letters</li>
                <li>Add numbers and special characters</li>
                <li>Avoid common words or phrases</li>
                <li>Don't use personal information</li>
              </ul>
              
              <h4>Password Managers:</h4>
              <p>Consider using a password manager to generate and store complex passwords securely.</p>
              
              <h4>Multi-Factor Authentication:</h4>
              <p>Enable MFA wherever possible for an additional layer of security beyond just passwords.</p>
            `,
            category: 'Security Basics',
            readTime: '7 min',
            difficulty: 'Beginner',
            lastUpdated: '2023-09-20',
            completed: false
          },
          {
            id: 3,
            title: 'Two-Factor Authentication (2FA)',
            content: 'Understand how 2FA adds an extra layer of security to your online accounts.',
            detailedContent: `
              <h4>What is 2FA?</h4>
              <p>Two-factor authentication adds a second step to your login process, making it harder for attackers to access your accounts.</p>
              
              <h4>Types of 2FA:</h4>
              <ul>
                <li><strong>SMS/text message codes</strong> - Sent to your phone</li>
                <li><strong>Authenticator apps</strong> - Generate time-based codes</li>
                <li><strong>Biometric verification</strong> - Fingerprint or facial recognition</li>
                <li><strong>Hardware tokens</strong> - Physical devices that generate codes</li>
              </ul>
              
              <h4>Setting Up 2FA:</h4>
              <p>Most online services offer 2FA in their security settings. Look for "Two-Factor Authentication," "2FA," "Multi-Factor Authentication," or "MFA."</p>
              
              <h4>Best Practices:</h4>
              <ul>
                <li>Use an authenticator app instead of SMS when possible</li>
                <li>Keep backup codes in a secure place</li>
                <li>Enable 2FA on all important accounts</li>
              </ul>
            `,
            category: 'Advanced Security',
            readTime: '8 min',
            difficulty: 'Intermediate',
            lastUpdated: '2023-11-05',
            completed: false
          },
          {
            id: 4,
            title: 'Social Engineering Defense',
            content: 'Learn how attackers manipulate people into revealing confidential information.',
            detailedContent: `
              <h4>Understanding Social Engineering</h4>
              <p>Social engineering attacks manipulate people into breaking normal security procedures, rather than hacking systems directly.</p>
              
              <h4>Common Techniques:</h4>
              <ul>
                <li><strong>Pretexting</strong> - Creating a fabricated scenario</li>
                <li><strong>Baiting</strong> - Offering something enticing</li>
                <li><strong>Quid pro quo</strong> - Requesting information for a service</li>
                <li><strong>Tailgating</strong> - Following someone into a secure area</li>
              </ul>
              
              <h4>Red Flags:</h4>
              <ul>
                <li>Requests for sensitive information</li>
                <li>Urgency or pressure to act quickly</li>
                <li>Too-good-to-be-true offers</li>
                <li>Unsolicited contacts</li>
              </ul>
              
              <h4>Defensive Strategies:</h4>
              <ul>
                <li>Verify identities before sharing information</li>
                <li>Be cautious of unsolicited requests</li>
                <li>Follow company security policies</li>
                <li>Report suspicious activity</li>
              </ul>
            `,
            category: 'Threats',
            readTime: '10 min',
            difficulty: 'Intermediate',
            lastUpdated: '2023-10-28',
            completed: false
          },
          {
            id: 5,
            title: 'Secure Web Browsing',
            content: 'Tips for staying safe while browsing the internet and recognizing secure websites.',
            detailedContent: `
              <h4>Secure Browsing Essentials</h4>
              <p>Your browsing habits significantly impact your online security. Follow these practices to browse safely.</p>
              
              <h4>HTTPS and SSL Certificates:</h4>
              <p>Always look for the padlock icon and "https://" in the address bar, indicating a secure connection.</p>
              
              <h4>Browser Security Settings:</h4>
              <ul>
                <li>Keep your browser updated</li>
                <li>Enable phishing and malware protection</li>
                <li>Use privacy-focused extensions</li>
                <li>Clear cookies and cache regularly</li>
              </ul>
              
              <h4>Safe Download Practices:</h4>
              <ul>
                <li>Only download from trusted sources</li>
                <li>Scan files with antivirus software</li>
                <li>Be cautious with browser extensions</li>
                <li>Avoid pirated software</li>
              </ul>
              
              <h4>Privacy Considerations:</h4>
              <ul>
                <li>Use private browsing when appropriate</li>
                <li>Consider using a VPN</li>
                <li>Review privacy settings on websites</li>
                <li>Limit data sharing</li>
              </ul>
            `,
            category: 'Best Practices',
            readTime: '9 min',
            difficulty: 'Beginner',
            lastUpdated: '2023-11-12',
            completed: false
          },
          {
            id: 6,
            title: 'Mobile Device Security',
            content: 'Best practices for securing your smartphones and tablets against cyber threats.',
            detailedContent: `
              <h4>Mobile Security Importance</h4>
              <p>With mobile devices storing vast amounts of personal data, securing them is critical.</p>
              
              <h4>Device Protection:</h4>
              <ul>
                <li>Use strong passcodes or biometric authentication</li>
                <li>Enable device encryption</li>
                <li>Install reputable security software</li>
                <li>Keep operating systems updated</li>
              </ul>
              
              <h4>App Security:</h4>
              <ul>
                <li>Download apps only from official stores</li>
                <li>Review app permissions carefully</li>
                <li>Update apps regularly</li>
                <li>Remove unused apps</li>
              </ul>
              
              <h4>Public Wi-Fi Risks:</h4>
              <ul>
                <li>Avoid accessing sensitive information on public networks</li>
                <li>Use a VPN when on public Wi-Fi</li>
                <li>Disable auto-connect to Wi-Fi networks</li>
                <li>Forget networks after use</li>
              </ul>
              
              <h4>Theft and Loss Protection:</h4>
              <ul>
                <li>Enable remote locate and wipe features</li>
                <li>Back up data regularly</li>
                <li>Don't store sensitive information unnecessarily</li>
              </ul>
            `,
            category: 'Device Security',
            readTime: '11 min',
            difficulty: 'Intermediate',
            lastUpdated: '2023-11-08',
            completed: false
          }
        ];
        
        setContent(mockData);
        setFilteredContent(mockData);
        
        // Load saved progress
        const savedProgress = localStorage.getItem('awarenessProgress');
        if (savedProgress) {
          const progressData = JSON.parse(savedProgress);
          setCompletedItems(progressData.completedItems || []);
          setBookmarkedItems(progressData.bookmarkedItems || []);
        }
      } catch (error) {
        console.error('Error fetching awareness content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAwarenessContent();
  }, []);

  // Update progress when completed items change
  useEffect(() => {
    if (content.length > 0) {
      const progressValue = (completedItems.length / content.length) * 100;
      setProgress(progressValue);
      
      // Save progress to localStorage
      localStorage.setItem('awarenessProgress', JSON.stringify({
        completedItems,
        bookmarkedItems
      }));
    }
  }, [completedItems, bookmarkedItems, content.length]);

  // Filter content based on category and search term
  useEffect(() => {
    let result = content;
    
    if (selectedCategory !== 'All') {
      result = result.filter(item => item.category === selectedCategory);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.title.toLowerCase().includes(term) || 
        item.content.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term)
      );
    }
    
    setFilteredContent(result);
  }, [selectedCategory, searchTerm, content]);

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setShowModal(true);
    
    // Mark as read if not already completed
    if (!completedItems.includes(item.id)) {
      setCompletedItems([...completedItems, item.id]);
    }
  };

  const toggleBookmark = (id, e) => {
    e.stopPropagation();
    if (bookmarkedItems.includes(id)) {
      setBookmarkedItems(bookmarkedItems.filter(itemId => itemId !== id));
    } else {
      setBookmarkedItems([...bookmarkedItems, id]);
    }
  };

  const getDifficultyVariant = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'success';
      case 'Intermediate': return 'warning';
      case 'Advanced': return 'danger';
      default: return 'secondary';
    }
  };

  const getCategoryIcon = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.icon : ShieldCheck;
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading cybersecurity resources...</p>
      </Container>
    );
  }

  return (
    <Container className="py-5 awareness-hub">
      {/* Header Section */}
      <Row className="mb-5">
        <Col>
          <div className="text-center">
            <h1 className="display-5 fw-bold mb-3">Cybersecurity Awareness Hub</h1>
            <p className="lead">Build your cyber defense knowledge with our curated security resources</p>
            
            {/* Progress Bar */}
            <div className="progress-section mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted">Your learning progress</span>
                <span className="fw-bold">{Math.round(progress)}% Complete</span>
              </div>
              <ProgressBar now={progress} className="mb-3" style={{ height: '10px' }} />
              <small className="text-muted">
                {completedItems.length} of {content.length} topics completed
              </small>
            </div>
          </div>
        </Col>
      </Row>

      {/* Search and Filter Section */}
      <Row className="mb-4">
        <Col md={8}>
          <div className="search-box position-relative">
            <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
            <input
              type="text"
              className="form-control ps-5"
              placeholder="Search cybersecurity topics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </Col>
        <Col md={4} className="mt-2 mt-md-0">
          <div className="d-flex align-items-center h-100">
            <Filter className="me-2 text-muted" />
            <select 
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
        </Col>
      </Row>

      {/* Category Filter Chips */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex flex-wrap gap-2">
            {categories.map(category => {
              const IconComponent = category.icon;
              return (
                <Badge
                  key={category.id}
                  bg={selectedCategory === category.id ? category.color : 'light'}
                  text={selectedCategory === category.id ? 'white' : 'dark'}
                  className="d-flex align-items-center px-3 py-2 cursor-pointer"
                  onClick={() => setSelectedCategory(category.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <IconComponent className="me-1" size={14} />
                  {category.name}
                </Badge>
              );
            })}
          </div>
        </Col>
      </Row>

      {/* Results Count */}
      {searchTerm && (
        <Row className="mb-3">
          <Col>
            <p className="text-muted">
              {filteredContent.length} result{filteredContent.length !== 1 ? 's' : ''} found for "{searchTerm}"
            </p>
          </Col>
        </Row>
      )}

      {/* Content Grid */}
      {filteredContent.length === 0 ? (
        <Row>
          <Col>
            <div className="text-center py-5">
              <EyeSlash size={48} className="text-muted mb-3" />
              <h4>No matching topics found</h4>
              <p className="text-muted">Try adjusting your search or filter criteria</p>
              <Button 
                variant="outline-primary" 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </Col>
        </Row>
      ) : (
        <Row>
          {filteredContent.map(item => {
            const CategoryIcon = getCategoryIcon(item.category);
            const isBookmarked = bookmarkedItems.includes(item.id);
            const isCompleted = completedItems.includes(item.id);
            
            return (
              <Col md={6} lg={4} key={item.id} className="mb-4">
                <Card 
                  className={`h-100 awareness-card ${isCompleted ? 'border-success' : ''}`}
                  onClick={() => handleItemClick(item)}
                >
                  <Card.Body className="d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <Badge bg="light" text="dark" className="d-flex align-items-center">
                        <CategoryIcon className="me-1" size={12} />
                        {item.category}
                      </Badge>
                      <Button
                        variant="link"
                        className="p-0 text-warning"
                        onClick={(e) => toggleBookmark(item.id, e)}
                      >
                        {isBookmarked ? <BookmarkFill size={18} /> : <Bookmark size={18} />}
                      </Button>
                    </div>
                    
                    <Card.Title className="h5">{item.title}</Card.Title>
                    <Card.Text className="flex-grow-1">{item.content}</Card.Text>
                    
                    <div className="mt-auto">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <Badge bg={getDifficultyVariant(item.difficulty)} pill>
                          {item.difficulty}
                        </Badge>
                        <small className="text-muted d-flex align-items-center">
                          <Clock className="me-1" size={12} />
                          {item.readTime}
                        </small>
                      </div>
                      
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Updated: {new Date(item.lastUpdated).toLocaleDateString()}
                        </small>
                        {isCompleted && (
                          <Badge bg="success" pill>
                            Completed
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                  
                  <Card.Footer className="bg-transparent">
                    <Button variant="outline-primary" size="sm" className="w-100">
                      Learn More <ArrowRight className="ms-1" />
                    </Button>
                  </Card.Footer>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      {/* Detail Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        {selectedItem && (
          <>
            <Modal.Header closeButton className="border-bottom-0 pb-0">
              <Modal.Title>{selectedItem.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="pt-0">
              <div className="d-flex gap-2 mb-3 flex-wrap">
                <Badge bg="light" text="dark">
                  <CategoryIcon className="me-1" size={12} />
                  {selectedItem.category}
                </Badge>
                <Badge bg={getDifficultyVariant(selectedItem.difficulty)}>
                  {selectedItem.difficulty}
                </Badge>
                <Badge bg="light" text="dark">
                  <Clock className="me-1" size={12} />
                  {selectedItem.readTime}
                </Badge>
                {completedItems.includes(selectedItem.id) && (
                  <Badge bg="success">
                    Completed
                  </Badge>
                )}
              </div>
              
              <div 
                dangerouslySetInnerHTML={{ __html: selectedItem.detailedContent }} 
                className="awareness-content"
              />
              
              {selectedItem.stats && (
                <Alert variant="info" className="mt-4">
                  <h6 className="alert-heading">Current Threat Landscape</h6>
                  <ul className="mb-0">
                    {selectedItem.stats.attacksUp && (
                      <li>Phishing attacks up {selectedItem.stats.attacksUp}% this year</li>
                    )}
                    {selectedItem.stats.reported && (
                      <li>Over {selectedItem.stats.reported} million attacks reported globally</li>
                    )}
                  </ul>
                </Alert>
              )}
            </Modal.Body>
            <Modal.Footer className="border-top-0">
              <Button 
                variant="outline-secondary" 
                onClick={() => setShowModal(false)}
              >
                Close
              </Button>
              <Button 
                variant={bookmarkedItems.includes(selectedItem.id) ? "warning" : "outline-warning"}
                onClick={() => toggleBookmark(selectedItem.id, { stopPropagation: () => {} })}
              >
                {bookmarkedItems.includes(selectedItem.id) ? (
                  <>
                    <BookmarkFill className="me-1" />
                    Bookmarked
                  </>
                ) : (
                  <>
                    <Bookmark className="me-1" />
                    Bookmark
                  </>
                )}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/* Quick Tips Carousel */}
      <Row className="mt-5">
        <Col>
          <h3 className="mb-4">Quick Cybersecurity Tips</h3>
          <Carousel indicators={false} className="tips-carousel">
            <Carousel.Item>
              <div className="p-4 bg-light rounded text-center">
                <h5>Update Software Regularly</h5>
                <p className="mb-0">Keep all your software updated to protect against known vulnerabilities.</p>
              </div>
            </Carousel.Item>
            <Carousel.Item>
              <div className="p-4 bg-light rounded text-center">
                <h5>Use Multi-Factor Authentication</h5>
                <p className="mb-0">Enable MFA on all important accounts for an extra layer of security.</p>
              </div>
            </Carousel.Item>
            <Carousel.Item>
              <div className="p-4 bg-light rounded text-center">
                <h5>Backup Your Data</h5>
                <p className="mb-0">Regularly backup important data to protect against ransomware attacks.</p>
              </div>
            </Carousel.Item>
          </Carousel>
        </Col>
      </Row>

      <style>{`
        .awareness-card {
          transition: transform 0.2s, box-shadow 0.2s;
          cursor: pointer;
        }
        .awareness-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
        }
        .cursor-pointer {
          cursor: pointer;
        }
        .awareness-content h4 {
          margin-top: 1.5rem;
          margin-bottom: 0.5rem;
          color: #0d6efd;
        }
        .awareness-content ul {
          padding-left: 1.5rem;
        }
        .awareness-content li {
          margin-bottom: 0.5rem;
        }
        .tips-carousel .carousel-item {
          background-color: transparent;
        }
        .progress-section {
          max-width: 500px;
          margin: 0 auto;
        }
      `}</style>
    </Container>
  );
};

export default Awareness;