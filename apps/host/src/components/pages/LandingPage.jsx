// components/LandingPage.jsx
import React from 'react';
import { Button } from 'primereact/button';

const LandingPage = ({ keycloak }) => {
    const handleLogin = () => {
        keycloak.login();
    };

    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to TMS</h1>
            <Button 
                label="Login here to continue" 
                icon="pi pi-sign-in" 
                className="p-button-primary" 
                onClick={handleLogin} 
                style={{ fontSize: '1.2rem', padding: '10px 20px', borderRadius: '5px' }} 
            />
        </div>
    );
};

export default LandingPage;