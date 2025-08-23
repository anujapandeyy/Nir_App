import React, { useState } from 'react';
import users from './users.json';
import './LogoScreen.css'; // Reuse your gradient and button styles


const LoginScreen = ({ onLoginSuccess, onRegister }) => {
  const [aadhaar, setAadhaar] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    const user = users.find(u => u.account === aadhaar && u.password === password);
    if (user) {
      setError('');
      onLoginSuccess(user);
    } else {
      setError('Invalid Aadhaar number or password.');
    }
  };

  return (
    <div className="logo-screen">
      <div className="logo-container fade-in" style={{ background: 'white', padding: '40px', borderRadius: '12px' }}>
        <h2 className="logo-title" style={{ color: '#0b4d8e' }}>Login</h2>

        <input
          type="text"
          placeholder="Aadhaar Number"
          value={aadhaar}
          onChange={(e) => setAadhaar(e.target.value)}
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        {error && <p style={{ color: 'red', marginBottom: '10px' }}>{error}</p>}

        <button className="launch-button" onClick={handleLogin}>
          Login
        </button>

        <p style={{ marginTop: '20px' }}>
          Don't have an account?{' '}
          <span
            onClick={onRegister}
            style={{ color: '#0b4d8e', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Register here
          </span>
        </p>
      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '10px',
  fontSize: '1rem',
  margin: '10px 0',
  borderRadius: '6px',
  border: '1px solid #ccc',
};

export default LoginScreen;
