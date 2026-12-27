import React, { useState } from 'react';
import SubmitButton from '../components/common/SubmitButton';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../context/NotificationContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { addNotification } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password);
      addNotification('Account created successfully!', 'success');
      navigate('/');
    } catch (err) {
      console.error('Registration error:', err);
      addNotification(err.response?.data?.message || 'Registration failed. Try a different email.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin">
      <div className="authphoto" aria-hidden="true" />
      <div className="authbody">
        <div className="kicker">Patient portal</div>
        <h1>Create your account</h1>
        <p>Manage prescriptions, medicines and appointments.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Full name
            <input value={name} autoComplete="name" required onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Email address
            <input
              type="email"
              value={email}
              required
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="new-password"
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              required
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <SubmitButton busy={loading} pending="Creating…">Create account</SubmitButton>
        </form>
        <Link className="jump" to="/login">
          Already registered? Sign in →
        </Link>
      </div>
    </div>
  );
};
export default Register;
