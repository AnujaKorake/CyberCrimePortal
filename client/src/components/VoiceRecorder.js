import React, { useState, useRef, useEffect } from 'react';
import { Card, Button, Alert, ProgressBar, Badge, Form, Modal } from 'react-bootstrap';
import { Mic, StopCircle, Trash, Send } from 'react-bootstrap-icons';
import axios from 'axios'; // Make sure you have axios installed

const VoiceRecorder = ({ onReportSubmit, userId }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioURL, setAudioURL] = useState('');
  const [transcript, setTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [error, setError] = useState('');
  const [incidentDetails, setIncidentDetails] = useState({
    location: '',
    date: '',
    additionalInfo: ''
  });

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
      clearInterval(timerRef.current);
    };
  }, []);

  // AI Detection functions
  const detectIncidentType = (text) => {
    if (!text || text.trim().length < 5) return { type: 'other', confidence: 0 };
    const textLower = text.toLowerCase();
    const patterns = {
      phishing: ['email', 'link', 'click', 'bank', 'password', 'verify', 'account', 'suspect'],
      fraud: ['money', 'payment', 'transfer', 'scam', 'fake', 'deceived', 'cheated'],
      theft: ['stolen', 'robbery', 'thief', 'took', 'missing', 'bicycle', 'motorcycle'],
      harassment: ['harass', 'threaten', 'follow', 'disturb', 'tease', 'stalk', 'abuse'],
      malware: ['virus', 'malware', 'hacked', 'infected', 'computer', 'slow', 'popup'],
      hacking: ['hack', 'breach', 'unauthorized', 'access', 'login', 'password changed'],
      social_engineering: ['call', 'phone', 'pretend', 'impersonate', 'trust', 'information']
    };

    let maxScore = 0;
    let detectedType = 'other';

    Object.entries(patterns).forEach(([type, keywords]) => {
      const score = keywords.filter(keyword => textLower.includes(keyword)).length;
      if (score > maxScore) {
        maxScore = score;
        detectedType = type;
      }
    });

    const confidence = maxScore > 0 ? Math.min((maxScore / patterns[detectedType].length) * 100, 95) : 0;
    return { type: detectedType, confidence };
  };

  const assessFraudRisk = (text) => {
    if (!text) return 0;
    const riskIndicators = [
      'immediate money', 'urgent', 'transfer now', 'government', 'lottery',
      'inheritance', 'bank details', 'send money', 'western union', 'payment'
    ];
    const riskFactors = riskIndicators.filter(indicator =>
      text.toLowerCase().includes(indicator)
    ).length;
    return Math.min(riskFactors * 25, 100);
  };

  const determineUrgency = (text, incidentType, fraudRisk) => {
    if (!text) return 'low';
    const urgentKeywords = ['emergency', 'urgent', 'immediately', 'now', 'asap', 'critical'];
    const hasUrgent = urgentKeywords.some(keyword => text.toLowerCase().includes(keyword));
    if (fraudRisk > 70 || hasUrgent || incidentType === 'theft') return 'high';
    if (fraudRisk > 40 || incidentType === 'phishing') return 'medium';
    return 'low';
  };

  const getDetectedPatterns = (type) => {
    const patterns = {
      phishing: ['suspicious_email', 'bank_reference', 'urgent_action', 'verification_request'],
      fraud: ['financial_transaction', 'unauthorized_activity', 'payment_request'],
      theft: ['stolen_property', 'missing_items', 'unauthorized_access'],
      harassment: ['threatening_behavior', 'unwanted_contact', 'personal_distress'],
      malware: ['system_infection', 'performance_issues', 'unexpected_popups'],
      hacking: ['account_compromise', 'password_issues', 'unauthorized_access'],
      social_engineering: ['impersonation', 'trust_abuse', 'information_gathering']
    };
    return patterns[type] || ['general_concern'];
  };

  const generateDescription = (type, transcriptText) => {
    if (!transcriptText) return "No description available";
    const descriptions = {
      phishing: `Phishing attempt detected: ${transcriptText.substring(0, 100)}...`,
      fraud: `Financial fraud suspected: ${transcriptText.substring(0, 100)}...`,
      theft: `Theft incident reported: ${transcriptText.substring(0, 100)}...`,
      harassment: `Harassment case identified: ${transcriptText.substring(0, 100)}...`,
      malware: `Malware infection suspected: ${transcriptText.substring(0, 100)}...`,
      hacking: `Account hacking detected: ${transcriptText.substring(0, 100)}...`,
      social_engineering: `Social engineering attempt: ${transcriptText.substring(0, 100)}...`
    };
    return descriptions[type] || `Cyber incident reported: ${transcriptText.substring(0, 100)}...`;
  };

  const getRecommendedAction = (type) => {
    const actions = {
      phishing: "Do not click links. Report to provider and delete email.",
      fraud: "Contact bank immediately. Freeze accounts and monitor transactions.",
      theft: "Change passwords immediately. Enable 2FA.",
      harassment: "Block sender. Report and keep evidence.",
      malware: "Run antivirus scan. Disconnect internet if needed.",
      hacking: "Change passwords. Enable 2FA and check recovery options.",
      social_engineering: "Do not share info. Verify identity through official channels."
    };
    return actions[type] || "Document and report to authorities.";
  };

  // Recording functions
  const startRecording = async () => {
    try {
      setError('');
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setError("Your browser doesn't support speech recognition. Use Chrome/Edge.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      let finalTranscript = '';
      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript + ' ';
          else interimTranscript += event.results[i][0].transcript;
        }
        setTranscript(finalTranscript + interimTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') setError('Microphone permission denied.');
        stopRecording();
      };

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioURL(URL.createObjectURL(audioBlob));
      };

      recognitionRef.current.start();
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);

    } catch (err) {
      console.error('Error accessing microphone:', err);
      setError('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') mediaRecorderRef.current.stop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
    clearInterval(timerRef.current);
  };

  const analyzeRecording = async () => {
    if (!transcript || transcript.trim().length < 5) {
      setError("Not enough speech detected. Try again.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setError('');

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const { type, confidence } = detectIncidentType(transcript);
      const fraudRisk = assessFraudRisk(transcript);
      const urgency = determineUrgency(transcript, type, fraudRisk);

      const analysis = {
        incidentType: type,
        confidence: Math.round(confidence),
        fraudRisk: Math.round(fraudRisk),
        urgency: urgency,
        detectedPatterns: getDetectedPatterns(type),
        description: generateDescription(type, transcript),
        recommendedAction: getRecommendedAction(type),
        transcript: transcript
      };
      setAnalysisResult(analysis);
    } catch (err) {
      console.error(err);
      setError("Analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearRecording = () => {
    stopRecording();
    setAudioURL('');
    setTranscript('');
    setAnalysisResult(null);
    setError('');
    audioChunksRef.current = [];
    setIncidentDetails({ location: '', date: '', additionalInfo: '' });
  };

  const handleSubmitReport = async () => {
    if (!analysisResult) return;
    setIsSubmitting(true);
    setError('');

    try {
      const reportData = {
        user_id: userId,
        title: analysisResult.description.substring(0, 50),
        type: analysisResult.incidentType,
        description: analysisResult.description,
        incident_date: incidentDetails.date || new Date().toISOString().split('T')[0],
        priority: analysisResult.urgency,
        dept_id: 1, // Default department for now
        location: incidentDetails.location,
        additional_info: incidentDetails.additionalInfo,
        audio_url: audioURL
      };

      // Submit to backend
      const res = await axios.post('/api/incident_reports', reportData);

      if (res.data.success) {
        alert('Report submitted successfully!');
        onReportSubmit && onReportSubmit(res.data.report);
        setShowSubmitModal(false);
        clearRecording();
      }

    } catch (err) {
      console.error(err);
      setError('Failed to submit report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <Card className="mt-4 shadow-sm">
        <Card.Header className="bg-info text-white"><h5>AI Voice Report Analysis</h5></Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <div className="text-center mb-3">
            {isRecording ? (
              <Button variant="danger" onClick={stopRecording}>
                <StopCircle className="me-2" /> Stop Recording ({formatTime(recordingTime)})
              </Button>
            ) : (
              <Button variant="primary" onClick={startRecording}>
                <Mic className="me-2" /> Start Recording
              </Button>
            )}
            {audioURL && !isRecording && (
              <Button variant="outline-secondary" onClick={clearRecording} className="ms-2">
                <Trash className="me-2" /> Clear
              </Button>
            )}
          </div>

          {audioURL && !isRecording && !analysisResult && (
            <div className="text-center mb-3">
              <audio controls src={audioURL} className="w-100 mb-2" />
              <Button variant="success" onClick={analyzeRecording}>
                {isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
              </Button>
            </div>
          )}

          {analysisResult && (
            <>
              <Alert variant="info" className="mt-3">
                <h6>🎯 AI Analysis Results</h6>
                <div><strong>Type:</strong> <Badge bg="warning">{analysisResult.incidentType}</Badge></div>
                <div><strong>Confidence:</strong> <Badge bg={analysisResult.confidence > 80 ? 'success' : 'warning'}>{analysisResult.confidence}%</Badge></div>
                <div><strong>Fraud Risk:</strong> <Badge bg={analysisResult.fraudRisk > 60 ? 'danger' : 'warning'}>{analysisResult.fraudRisk}%</Badge></div>
                <div><strong>Urgency:</strong> <Badge bg={analysisResult.urgency === 'high' ? 'danger' : analysisResult.urgency === 'medium' ? 'warning' : 'success'}>{analysisResult.urgency}</Badge></div>
                <div><strong>Description:</strong> {analysisResult.description}</div>
                <div><strong>Recommended Action:</strong> {analysisResult.recommendedAction}</div>
              </Alert>
              <div className="text-center">
                <Button variant="success" onClick={() => setShowSubmitModal(true)}>
                  <Send className="me-2" /> Submit Report
                </Button>
              </div>
            </>
          )}

          {transcript && <Alert variant="light"><strong>📝 Transcript:</strong> {transcript}</Alert>}
        </Card.Body>
      </Card>

      <Modal show={showSubmitModal} onHide={() => !isSubmitting && setShowSubmitModal(false)}>
        <Modal.Header closeButton><Modal.Title>Submit Incident Report</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3"><Form.Label>Location</Form.Label>
              <Form.Control type="text" placeholder="Location" value={incidentDetails.location} onChange={(e) => setIncidentDetails({ ...incidentDetails, location: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3"><Form.Label>Date of Incident</Form.Label>
              <Form.Control type="date" value={incidentDetails.date} onChange={(e) => setIncidentDetails({ ...incidentDetails, date: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3"><Form.Label>Additional Info</Form.Label>
              <Form.Control as="textarea" rows={3} value={incidentDetails.additionalInfo} onChange={(e) => setIncidentDetails({ ...incidentDetails, additionalInfo: e.target.value })} />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSubmitModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmitReport} disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default VoiceRecorder;
