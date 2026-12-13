import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../context/NotificationContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { addNotification } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      addNotification('Welcome back to CareTrail!', 'success');
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      addNotification(
        err.response?.data?.message || 'Login failed. Please check your email and password.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin">
      <div className="authphoto" aria-hidden="true" />
      <div className="authbody">
        <div className="kicker">Patient portal</div>
        <h1>Sign in to CareTrail</h1>
        <p>Manage prescriptions, medicines and appointments.</p>
        <form onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              value={password}
              required
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="primary" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : 'Sign in'}
          </button>
        </form>
        <Link className="jump" to="/register">
          Create an account →
        </Link>
      </div>
    </div>
  );
};
export default Login;
