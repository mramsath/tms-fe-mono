import React from 'react';
import { Button } from 'primereact/button';

const containerStyle = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100vh',
  gap: '16px',
  textAlign: 'center',
  padding: '0 16px',
};

const titleStyle = {
  fontSize: '28px',
  fontWeight: 600,
  color: '#111827',
};

const subtitleStyle = {
  fontSize: '14px',
  color: '#6B7280',
};

const buttonStyle = {
  fontSize: '1.1rem',
  padding: '10px 20px',
  borderRadius: '8px',
};

const LandingPage = ({ keycloak }) => {
  const handleLogin = () => {
    if (keycloak && typeof keycloak.login === 'function') {
      keycloak.login();
    }
  };

  return (
    <div style={containerStyle}>
      <div>
        <div style={titleStyle}>Welcome to TMS</div>
        <div style={subtitleStyle}>Please log in to continue</div>
      </div>
      <Button
        label="Login here to continue"
        icon="pi pi-sign-in"
        className="p-button-primary"
        onClick={handleLogin}
        style={buttonStyle}
      />
    </div>
  );
};

export default LandingPage;


