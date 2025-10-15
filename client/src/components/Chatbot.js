import React, { useState, useRef, useEffect } from 'react';
import { 
  Card, 
  Form, 
  Button, 
  InputGroup, 
  Badge, 
  Alert, 
  Collapse
} from 'react-bootstrap';
import { 
  Send, 
  Robot, 
  Trash, 
  Clock, 
  Mic, 
  MicMute,
  Lightbulb,
  ShieldCheck,
  ExclamationTriangle
} from 'react-bootstrap-icons';

const Chatbot = ({ userId, userRole }) => {
  const [messages, setMessages] = useState(() => {
    const savedMessages = localStorage.getItem(`chatbotMessages_${userId}`);
    return savedMessages
      ? JSON.parse(savedMessages)
      : [
          {
            text: "Hello! I'm your Cyber Assistant. I can help you report cybercrimes, check your report status, provide safety tips, and answer your questions about cybersecurity.",
            sender: 'bot',
            timestamp: new Date().toISOString(),
            type: 'greeting'
          }
        ];
  });

  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Chatbot Styles
  const styles = {
    chatbotCard: {
      borderRadius: '12px',
      overflow: 'hidden'
    },
    chatMessages: {
      backgroundColor: '#f8f9fa',
      height: '350px', 
      overflowY: 'auto'
    },
    messageBubble: {
      maxWidth: '85%',
      padding: '12px 16px',
      borderRadius: '18px',
      position: 'relative',
      wordWrap: 'break-word'
    },
    botMessage: {
      backgroundColor: '#e9ecef',
      border: '1px solid #dee2e6',
      borderBottomLeftRadius: '4px'
    },
    userMessage: {
      backgroundColor: '#0d6efd',
      color: 'white',
      borderBottomRightRadius: '4px'
    },
    errorMessage: {
      backgroundColor: '#fff3cd',
      borderColor: '#ffc107',
      color: '#664d03'
    },
    messageText: {
      marginBottom: '4px',
      whiteSpace: 'pre-line'
    },
    messageTime: {
      fontSize: '0.7rem',
      opacity: '0.7',
      display: 'flex',
      alignItems: 'center'
    },
    typingIndicator: {
      display: 'flex',
      padding: '12px 16px',
      background: '#e9ecef',
      borderRadius: '18px',
      borderBottomLeftRadius: '4px'
    },
    quickActions: {
      display: 'flex',
      flexWrap: 'wrap'
    }
  };

  // Initialize speech recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognizer = new SpeechRecognition();
      recognizer.continuous = false;
      recognizer.lang = 'en-US';
      recognizer.interimResults = false;
      recognizer.maxAlternatives = 1;

      recognizer.onstart = () => {
        setIsListening(true);
      };

      recognizer.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };

      recognizer.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        setError('Voice input failed. Please try again or type your message.');
      };

      recognizer.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognizer);
    } else {
      console.warn('Speech recognition not supported in this browser');
    }
  }, []);

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem(`chatbotMessages_${userId}`, JSON.stringify(messages));
  }, [messages, userId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(scrollToBottom, [messages]);

  const simulateTyping = async () => {
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
    setIsTyping(false);
  };

  // Text-to-speech
  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      speechSynthesis.speak(utter);
    }
  };

  // Voice input
  const handleVoiceInput = () => {
    if (recognition) {
      if (isListening) {
        recognition.stop();
        setIsListening(false);
      } else {
        try {
          recognition.start();
        } catch (error) {
          console.error('Recognition error:', error);
          setError('Voice input is not available at the moment. Please type your message.');
        }
      }
    } else {
      setError('Voice input is not supported in your browser.');
    }
  };

  // Process user message and generate appropriate response
  const processMessage = async (message) => {
    // Convert to lowercase for easier matching
    const lowerMessage = message.toLowerCase();
    
    // Check for report status inquiries
    if (lowerMessage.includes('status') || lowerMessage.includes('report')) {
      try {
        const response = await fetch(`/api/reports/status/${userId}`, {
          headers: {
            'Authorization': `Token ${localStorage.getItem('authToken')}`
          }
        });
        
        if (response.ok) {
          const reports = await response.json();
          if (reports.length > 0) {
            let statusMessage = "Here are your recent reports:\n";
            reports.slice(0, 3).forEach(report => {
              statusMessage += `\n- Report #${report.id}: ${report.status} (${new Date(report.date).toLocaleDateString()})`;
            });
            
            if (reports.length > 3) {
              statusMessage += `\n\nYou have ${reports.length - 3} more reports. Visit your dashboard for details.`;
            }
            
            return statusMessage;
          } else {
            return "You don't have any submitted reports yet. Would you like to file a new cybercrime report?";
          }
        }
      } catch (error) {
        console.error('Error fetching report status:', error);
      }
    }
    
    // Check for safety tips
    if (lowerMessage.includes('tip') || lowerMessage.includes('safety') || lowerMessage.includes('secure')) {
      const tips = [
        "Always use strong, unique passwords for different accounts.",
        "Enable two-factor authentication wherever possible.",
        "Be cautious of suspicious emails and links - don't click on unknown sources.",
        "Keep your software and operating systems updated regularly.",
        "Use a VPN when connecting to public Wi-Fi networks.",
        "Regularly back up your important data to a secure location.",
        "Check privacy settings on social media accounts to limit exposed information."
      ];
      
      return `Cyber Safety Tip: ${tips[Math.floor(Math.random() * tips.length)]}`;
    }
    
    // Check for report filing
    if (lowerMessage.includes('report') && (lowerMessage.includes('file') || lowerMessage.includes('new'))) {
      return "To file a new cybercrime report, please go to the 'Report Incident' section in your dashboard. I can help you with information about different types of cybercrimes if you're unsure what category your incident falls under.";
    }
    
    // Check for cybercrime information
    if (lowerMessage.includes('phishing') || lowerMessage.includes('scam')) {
      return "Phishing is a cybercrime where targets are contacted by email, telephone, or text message by someone posing as a legitimate institution to lure individuals into providing sensitive data. If you've received a suspicious message, don't click any links and report it immediately.";
    }
    
    if (lowerMessage.includes('malware') || lowerMessage.includes('virus')) {
      return "Malware is malicious software designed to harm or exploit any programmable device or network. Common types include viruses, worms, Trojan horses, ransomware, and spyware. Use reputable antivirus software and avoid downloading from untrusted sources.";
    }
    
    if (lowerMessage.includes('identity theft') || lowerMessage.includes('identity fraud')) {
      return "Identity theft occurs when someone uses your personal information without your permission to commit fraud. Monitor your accounts regularly, use strong passwords, and be cautious about sharing personal information online.";
    }
    
    // Default response for other queries
    return "I'm here to help with cybercrime reporting and cybersecurity information. You can ask me about: \n- Your report status \n- Safety tips \n- How to file a report \n- Information about different cybercrimes \n\nHow else can I assist you today?";
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isTyping) return;

    const userMessage = {
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    setInputMessage('');
    setError('');
    inputRef.current?.focus();

    try {
      await simulateTyping();

      let botReply = '';
      
      // FIRST: Try to call the AI API (Google Gemini)
      try {
        console.log('🤖 Calling AI API...');
        const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';
        const response = await fetch(`${API_BASE_URL}/ai/chat`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Token ${localStorage.getItem('authToken')}`
          },
          body: JSON.stringify({
            message: currentInput,
            userId: userId,
            conversationHistory: messages.slice(-10).map(msg => ({
              role: msg.sender === 'user' ? 'user' : 'assistant',
              content: msg.text
            }))
          })
        });

        if (response.ok) {
          const data = await response.json();
          botReply = data.reply;
          console.log('✅ AI response received:', botReply.substring(0, 100) + '...');
        } else {
          console.warn('⚠️ AI API failed with status:', response.status);
          throw new Error(`API returned ${response.status}`);
        }
      } catch (apiError) {
        console.warn('⚠️ AI API error, falling back to local processing:', apiError.message);
        // FALLBACK: Use local processing if AI API fails
        botReply = await processMessage(currentInput);
        console.log('📝 Using local response');
      }

      const botMessage = {
        text: botReply,
        sender: 'bot',
        timestamp: new Date().toISOString(),
        type: 'response'
      };

      setMessages(prev => [...prev, botMessage]);
      speak(botReply);

    } catch (err) {
      console.error('❌ Error sending message:', err);
      setError('Failed to get a response. Please check your connection and try again.');
      
      // Fallback response
      const fallbackMessage = {
        text: "I'm experiencing technical difficulties. Please try again shortly or visit the help section for immediate assistance.",
        sender: 'bot',
        timestamp: new Date().toISOString(),
        type: 'error'
      };
      
      setMessages(prev => [...prev, fallbackMessage]);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        text: "Hello! I'm your Cyber Assistant. I can help you report cybercrimes, check your report status, provide safety tips, and answer your questions about cybersecurity.",
        sender: 'bot',
        timestamp: new Date().toISOString(),
        type: 'greeting'
      }
    ]);
    setError('');
    localStorage.removeItem(`chatbotMessages_${userId}`);
  };

  const formatTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const quickActions = [
    { text: "Check my report status", prompt: "What is the status of my reports?" },
    { text: "How to report phishing?", prompt: "How do I report a phishing attempt?" },
    { text: "Safety tips", prompt: "Give me a cybersecurity safety tip" },
    { text: "What is identity theft?", prompt: "Explain identity theft" }
  ];

  const handleQuickAction = (prompt) => {
    setInputMessage(prompt);
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  // Animation for typing indicator
  const TypingAnimation = () => (
    <div style={styles.typingIndicator}>
      <span style={{
        height: '8px',
        width: '8px',
        float: 'left',
        margin: '0 2px',
        backgroundColor: '#6c757d',
        display: 'block',
        borderRadius: '50%',
        opacity: '0.4',
        animation: 'typing 1s infinite'
      }}></span>
      <span style={{
        height: '8px',
        width: '8px',
        float: 'left',
        margin: '0 2px',
        backgroundColor: '#6c757d',
        display: 'block',
        borderRadius: '50%',
        opacity: '0.4',
        animation: 'typing 1s 0.33s infinite'
      }}></span>
      <span style={{
        height: '8px',
        width: '8px',
        float: 'left',
        margin: '0 2px',
        backgroundColor: '#6c757d',
        display: 'block',
        borderRadius: '50%',
        opacity: '0.4',
        animation: 'typing 1s 0.66s infinite'
      }}></span>
      
      <style>
        {`
          @keyframes typing {
            0%, 100% {
              opacity: 0.4;
              transform: scale(1);
            }
            50% {
              opacity: 1;
              transform: scale(1.2);
            }
          }
        `}
      </style>
    </div>
  );

  return (
    <>
      <Card className="shadow-sm" style={styles.chatbotCard}>
        <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            <Robot className="me-2" size={20} />
            <strong>AI Cyber Assistant</strong>
            <Badge bg="light" text="dark" className="ms-2">Beta</Badge>
          </div>
          <div>
            <Button 
              variant="outline-light" 
              size="sm" 
              className="me-2"
              onClick={() => setShowTips(!showTips)}
              title="Safety tips"
            >
              <Lightbulb size={14} />
            </Button>
            <Button 
              variant="outline-light" 
              size="sm" 
              onClick={clearChat} 
              title="Clear conversation"
            >
              <Trash size={14} />
            </Button>
          </div>
        </Card.Header>

        <Card.Body className="p-0">
          <Collapse in={showTips}>
            <div>
              <Alert variant="info" className="m-3 mb-0">
                <Alert.Heading className="h6">
                  <ShieldCheck className="me-2" />
                  Cyber Safety Tip
                </Alert.Heading>
                <p className="small mb-0">
                  Always verify the authenticity of emails requesting personal information. 
                  Legitimate organizations will never ask for sensitive data via email.
                </p>
              </Alert>
            </div>
          </Collapse>

          <div className="p-3 bg-light border-bottom">
            <Card.Text className="mb-0 text-muted small">
              Ask about report status, safety tips, or cybercrime information. Conversations are encrypted and private.
            </Card.Text>
            
            <div style={styles.quickActions} className="mt-2">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline-primary"
                  size="sm"
                  className="me-2 mb-1"
                  onClick={() => handleQuickAction(action.prompt)}
                >
                  {action.text}
                </Button>
              ))}
            </div>
          </div>

          <div 
            className="p-3" 
            ref={chatContainerRef}
            style={styles.chatMessages}
          >
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
              >
                <div
                  style={{
                    ...styles.messageBubble,
                    ...(msg.sender === 'user' ? styles.userMessage : styles.botMessage),
                    ...(msg.type === 'error' ? styles.errorMessage : {})
                  }}
                >
                  <div style={styles.messageText}>{msg.text}</div>
                  <div style={styles.messageTime}>
                    <Clock size={10} className="me-1" />
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="d-flex mb-3 justify-content-start">
                <TypingAnimation />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {error && (
            <Alert variant="warning" className="m-3 mb-0 py-2 small">
              <ExclamationTriangle className="me-1" size={12} />
              {error}
            </Alert>
          )}

          <div className="p-3 border-top">
            <Form onSubmit={handleSendMessage}>
              <InputGroup>
                <Form.Control
                  ref={inputRef}
                  as="textarea"
                  rows={1}
                  placeholder="Ask about your reports, safety tips, or cybercrime information..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isTyping}
                  style={{ resize: 'none' }}
                />
                <Button 
                  variant={isListening ? "danger" : "outline-secondary"} 
                  type="button" 
                  onClick={handleVoiceInput}
                  disabled={!recognition}
                  title={recognition ? "Voice input" : "Voice input not supported"}
                >
                  {isListening ? <MicMute /> : <Mic />}
                </Button>
                <Button 
                  variant="primary" 
                  type="submit" 
                  disabled={!inputMessage.trim() || isTyping}
                >
                  <Send />
                </Button>
              </InputGroup>
              <div className="text-muted small mt-2">
                Press Enter to send • Shift+Enter for new line • 🎤 Voice input available
              </div>
            </Form>
          </div>
        </Card.Body>
      </Card>

      <style>
        {`
          @media (max-width: 768px) {
            .message-bubble {
              max-width: 90% !important;
            }
            
            .quick-actions {
              flex-direction: column;
              align-items: flex-start;
            }
            
            .quick-actions .btn {
              margin-bottom: 5px;
            }
          }
        `}
      </style>
    </>
  );
};

export default Chatbot;