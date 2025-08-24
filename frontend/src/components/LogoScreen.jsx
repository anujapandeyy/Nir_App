import React from 'react';
import './LogoScreen.css'; // Make sure this CSS file is imported

const LogoScreen = ({ onNext }) => {
  return (
    <div className="logo-screen">
      <div className="logo-container fade-in">
        <img
          src="/Nirmalya_logo.jpg"
          alt="Nirmalya.AI Logo"
          className="logo-image"
        />
        <h2 className="logo-title">Nirmalya</h2>
        <p className="logo-subtitle">Welcome to the future of waste management.</p>
        <button onClick={onNext} className="launch-button">
          Launch Reward Predictor
        </button>
      </div>
    </div>
  );
};

export default LogoScreen;
