import React, { useState } from 'react';
import './LogoScreen.css'; // Uses your existing gradient and styling

const RegScreen = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    aadhar: '',
    rationCard: '',
    taxpayerInfo: '',
    bankDetails: '',
    phone: '',
    citizenType: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const existingUsers = JSON.parse(localStorage.getItem('users')) || [];

    // Prevent duplicate Aadhaar registration
    if (existingUsers.find(user => user.aadhar === formData.aadhar)) {
      alert("User with this Aadhaar already exists.");
      return;
    }

    const newUser = {
      ...formData,
      account: formData.aadhar, // for login compatibility
    };

    existingUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(existingUsers));

    alert("Registration successful!");
    onSubmit(); // Redirect after successful registration
  };

  return (
    <div className="logo-screen">
      <form className="logo-container fade-in" onSubmit={handleSubmit}
        style={{ background: 'white', padding: '40px', borderRadius: '12px', maxWidth: '500px', width: '100%' }}
      >
        <h2 className="logo-title" style={{ color: '#0b4d8e' }}>Register</h2>

        <input type="text" name="name" placeholder="Full Name" required onChange={handleChange} style={inputStyle} />
        <input type="text" name="aadhar" placeholder="Aadhaar Number" required onChange={handleChange} style={inputStyle} />
        <input type="text" name="rationCard" placeholder="Ration Card Number" onChange={handleChange} style={inputStyle} />
        <input type="text" name="taxpayerInfo" placeholder="Taxpayer Info (PAN/Other)" onChange={handleChange} style={inputStyle} />
        <input type="text" name="bankDetails" placeholder="Bank Account Number" required onChange={handleChange} style={inputStyle} />
        <input type="tel" name="phone" placeholder="Phone Number" required onChange={handleChange} style={inputStyle} />

        <select name="citizenType" required onChange={handleChange} style={inputStyle}>
          <option value="">Select Citizen Type</option>
          <option value="Urban">Urban</option>
          <option value="Rural">Rural</option>
          <option value="Below Poverty Line">Below Poverty Line</option>
          <option value="Senior Citizen">Senior Citizen</option>
        </select>

        <input type="password" name="password" placeholder="Create Password" required onChange={handleChange} style={inputStyle} />

        <button type="submit" className="launch-button" style={{ marginTop: '20px' }}>
          Submit Registration
        </button>
      </form>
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

export default RegScreen;
