// components/OTPVerification.js
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';

const OTPVerification = ({ phone, onVerify, onResend }) => {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const handleChange = (e) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 6) {
            setOtp(value);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            setIsLoading(false);
            return;
        }

        try {
            const res = await axios.post('http://localhost:8000/api/verify-otp', {
                phone,
                otp
            });

            if (res.data.success) {
                onVerify(otp);
            } else {
                setError(res.data.error || 'OTP verification failed');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'OTP verification failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        setError('');
        setIsLoading(true);

        try {
            const res = await axios.post('http://localhost:8000/api/send-otp', {
                phone
            });

            if (res.data.success) {
                setCountdown(60); // 60 seconds countdown
                alert('OTP has been resent to your phone');
            } else {
                setError(res.data.error || 'Failed to resend OTP');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to resend OTP');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={6} lg={4}>
                    <Card className="shadow">
                        <Card.Header className="bg-primary text-white text-center py-4">
                            <h3 className="mb-0">Verify Your Phone</h3>
                            <p className="mb-0">We've sent a code to {phone}</p>
                        </Card.Header>
                        <Card.Body className="p-4">
                            {error && <Alert variant="danger">{error}</Alert>}

                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Enter 6-digit OTP</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="123456"
                                        value={otp}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                        maxLength={6}
                                    />
                                </Form.Group>

                                <Button
                                    variant="primary"
                                    type="submit"
                                    className="w-100 py-2 mb-3"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Verifying...' : 'Verify OTP'}
                                </Button>
                            </Form>

                            <div className="text-center">
                                <p className="text-muted">
                                    Didn't receive the code?{' '}
                                    {countdown > 0 ? (
                                        <span>Resend in {countdown}s</span>
                                    ) : (
                                        <Button
                                            variant="link"
                                            onClick={handleResend}
                                            disabled={isLoading}
                                            className="p-0"
                                        >
                                            Resend OTP
                                        </Button>
                                    )}
                                </p>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default OTPVerification;