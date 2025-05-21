import React, { useState } from 'react';
import { Button, Box, Typography, TextField, Link } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { signup } from '@tms/shared';

const SignupPage = () => {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const handleSignup = async () => {
    if (!userName) {
      setError('Username is required');
      return;
    }
    if (!email) {
      setError('Email is required');
      return;
    }
    if (!validateEmail(email)) {
      setError('Invalid email format');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (!confirmPassword) {
      setError('Confirm Password is required');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!firstName) {
      setError('First Name is required');
      return;
    }
    if (!lastName) {
      setError('Last Name is required');
      return;
    }
    setError('');

    try {
      const userData = {
        userName,
        email,
        password,
        firstName,
        lastName,
        roles: ['admin'],
      };
      await signup(userData);
      navigate('/');
    } catch (error) {
      setError('Signup failed. Please try again.');
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <Typography variant="h3" gutterBottom>
        Signup
      </Typography>
      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
      <TextField label="Username" variant="outlined" sx={{ mb: 2 }} value={userName} onChange={(e) => setUserName(e.target.value)} />
      <TextField label="Email" variant="outlined" sx={{ mb: 2 }} value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField label="Password" type="password" variant="outlined" sx={{ mb: 2 }} value={password} onChange={(e) => setPassword(e.target.value)} />
      <TextField label="Confirm Password" type="password" variant="outlined" sx={{ mb: 2 }} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
      <TextField label="First Name" variant="outlined" sx={{ mb: 2 }} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
      <TextField label="Last Name" variant="outlined" sx={{ mb: 2 }} value={lastName} onChange={(e) => setLastName(e.target.value)} />
      <Button variant="contained" color="secondary" onClick={handleSignup} sx={{ mb: 2 }}>
        Signup
      </Button>
      <Typography variant="body2">
        Already have an account? <Link href="/">Login</Link>
      </Typography>
    </Box>
  );
};

export default SignupPage;