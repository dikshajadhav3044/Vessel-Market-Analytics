
import { useState } from 'react';

import {
  Ship,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

import api, { setTokens, clearTokens } from './api';
import './Login.css';


export default function Login({ onLogin }) {

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');


  const handleLogin = async (e) => {

    e.preventDefault();

    setLoading(true);
    setError('');

    try {

      const response = await api.post('token/', {
        username,
        password
      });

      const { access, refresh } = response.data;

      setTokens(access, refresh);

      const profile = await api.get('profile/');

      onLogin(profile.data, access);

    } catch (err) {

      clearTokens();

      if (err.response?.status === 401) {
        setError('Invalid username or password.');
      } else {
        setError('Unable to connect. Please try again.');
      }

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="login-page">

      <div className="login-brand">

        <Ship size={64} />

        <h1>Vessel Market Analytics</h1>

        <p>
          Maritime intelligence.
          Smarter market decisions.
        </p>

        <div className="brand-tag">
          Fleet Performance & Market Intelligence
        </div>

      </div>


      <div className="login-panel">

        <form
          className="login-card"
          onSubmit={handleLogin}
        >

          <div className="login-logo">
            <Ship size={32} />
          </div>

          <h2>Welcome back</h2>

          <p>
            Sign in to your analytics workspace.
          </p>


          {error && (

            <div
              className="login-error"
              role="alert"
            >
              <AlertCircle size={18} />
              {error}
            </div>

          )}


          <label htmlFor="username">
            Username
          </label>

          <div className="input-group">

            <User size={19} />

            <input
              id="username"
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
              autoComplete="username"
              required
            />

          </div>


          <label htmlFor="password">
            Password
          </label>

          <div className="input-group">

            <Lock size={19} />

            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
              onClick={() =>
                setShowPassword(!showPassword)
              }
              className="password-toggle"
            >

              {showPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />
              }

            </button>

          </div>


          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >

            {loading ? 'Signing in...' : 'Sign In'}

            <ArrowRight size={19} />

          </button>


          <div className="login-footer">
            Authorized personnel only
          </div>

        </form>

      </div>

    </div>

  );

}
