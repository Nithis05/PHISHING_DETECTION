import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, UserPlus } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setMessage({ text: '', type: '' });

    const endpoint = isSignup ? 'http://localhost:3001/api/signup' : 'http://localhost:3001/api/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      if (isSignup) {
        setMessage({ text: 'Sign up successful! Please log in with your credentials.', type: 'success' });
        setIsSignup(false);
        setPassword('');
      } else {
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/inbox');
      }
    } catch (error) {
      setMessage({ text: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-icon">
            <Mail size={32} color="#ffffff" />
          </div>
          <h1>SecureMail</h1>
          <p>{isSignup ? 'Create a legitimate account to get started.' : 'Login to access your secure inbox.'}</p>
        </div>

        {message.text && (
          <div className={`alert-banner ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <Mail className="input-icon" size={20} />
            <input 
              type="email" 
              placeholder="Email Address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          
          <div className="input-group">
            <Lock className="input-icon" size={20} />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? (
              <span>Processing...</span>
            ) : isSignup ? (
              <>
                Create Account
                <UserPlus size={20} />
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="login-toggle">
          {isSignup ? (
            <p>
              Already have an account?{' '}
              <button 
                type="button" 
                className="toggle-link"
                onClick={() => {
                  setIsSignup(false);
                  setMessage({ text: '', type: '' });
                }}
                disabled={loading}
              >
                Sign In
              </button>
            </p>
          ) : (
            <p>
              Don't have an account?{' '}
              <button 
                type="button" 
                className="toggle-link"
                onClick={() => {
                  setIsSignup(true);
                  setMessage({ text: '', type: '' });
                }}
                disabled={loading}
              >
                Sign Up
              </button>
            </p>
          )}
        </div>

        <div className="login-footer">
          <p>This is a simulated environment for phishing detection.</p>
        </div>
      </div>

      <div className="background-elements">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
    </div>
  );
}
