import React from 'react';
import './CitizenTypeSelect.css';

const CitizenTypeSelect = ({ onSelect }) => {
  return (
      <div className="logo-screen">
      <div className="citizen-select">
        <h2 className="citizen-logo-subtitle">Select Your Citizen Type</h2>
        <div className="button-group">
          <button className="launch-button" onClick={() => onSelect('ration')}>
            Ration Card Holder
          </button>
          <button className="launch-button" onClick={() => onSelect('taxpayer')}>
            Tax Payer
          </button>
        </div>
      </div>
    </div>
  );
};

export default CitizenTypeSelect;