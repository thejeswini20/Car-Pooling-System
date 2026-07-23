import React, { useState } from 'react';
import axios from 'axios';

export default function Login({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('driver');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const url = isLogin 
        ? 'http://localhost:5000/api/auth/login' 
        : 'http://localhost:5000/api/auth/register';

      const payload = isLogin 
        ? { username, password } 
        : { username, password, role, contactNumber };

      const response = await axios.post(url, payload);
      
      if (response.data && response.data.token) {
        onAuthSuccess(response.data);
      } else {
        setError('Unexpected authentication response.');
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'An error occurred. Please verify your connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h1>{isLogin ? 'Driver Engine' : 'New Account'}</h1>
      <p>{isLogin ? 'Sign in to access your ride dashboard' : 'Join LinkRide car pooling network'}</p>

      {error && <div className="alert-popup alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <>
            <div className="role-selector">
              <button
                type="button"
                className={`role-btn ${role === 'driver' ? 'active' : ''}`}
                onClick={() => setRole('driver')}
              >
                🚗 Driver
              </button>
              <button
                type="button"
                className={`role-btn ${role === 'passenger' ? 'active' : ''}`}
                onClick={() => setRole('passenger')}
              >
                👤 Passenger
              </button>
            </div>
            <input
              type="text"
              placeholder="Contact Number"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              required
            />
          </>
        )}

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" className="action-btn" disabled={loading}>
          {loading ? 'Processing...' : isLogin ? 'Start Engine' : 'Register Account'}
        </button>
      </form>

      <div className="toggle-auth-mode">
        {isLogin ? "Don't have an account?" : "Already have an account?"}
        <span 
          className="toggle-auth-link" 
          onClick={() => {
            setIsLogin(!isLogin);
            setError('');
          }}
        >
          {isLogin ? 'Register Here' : 'Login Here'}
        </span>
      </div>
    </div>
  );
}
