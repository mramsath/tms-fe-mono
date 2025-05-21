import React from 'react';
import { Button } from 'primereact/button';

const LogoutButton = ({ keycloak }) => {
  const handleLogout = () => {
    keycloak.logout();
    localStorage.removeItem('authToken');
  };

  return (
    <Button 
      label="Logout" 
      icon="pi pi-sign-out" 
      className="p-button-danger" 
      onClick={handleLogout} 
      style={{ padding: '10px', margin: '10px' }} 
    />
  );
};

export default LogoutButton;