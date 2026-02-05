import React, { useEffect, useState, useCallback } from 'react';
import { Button } from 'primereact/button';

const containerBaseStyle = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '100vh',
  textAlign: 'center',
  padding: '24px 16px',
  overflow: 'hidden',
};

const cardBaseStyle = {
  borderRadius: '16px',
  padding: '32px 28px',
  maxWidth: '480px',
  width: '100%',
  boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '16px',
  backdropFilter: 'saturate(140%) blur(2px)',
};

const logoBaseStyle = {
  width: '64px',
  height: '64px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: '22px',
  boxShadow: '0 6px 14px rgba(99,102,241,0.35)',
};

const titleBaseStyle = {
  fontSize: '32px',
  fontWeight: 800,
  letterSpacing: '-0.02em',
};

const subtitleBaseStyle = {
  fontSize: '14px',
  lineHeight: 1.7,
};

const hintBaseStyle = {
  fontSize: '12px',
};

const buttonBaseStyle = {
  fontSize: '1.05rem',
  padding: '12px 24px',
  borderRadius: '9999px',
};

const LandingPage = ({ keycloak }) => {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const handleLogin = useCallback(() => {
    if (isLoggingIn) return;
    if (keycloak && typeof keycloak.login === 'function') {
      setIsLoggingIn(true);
      keycloak.login();
    }
  }, [isLoggingIn, keycloak]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleLogin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleLogin]);

  useEffect(() => {
    const media = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setIsDark(Boolean(media && media.matches));
    update();
    if (media && media.addEventListener) {
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  const containerStyle = {
    ...containerBaseStyle,
    background: isDark
      ? 'radial-gradient(90% 80% at 10% 10%, #0b1220 0%, #0f172a 40%, #0b1220 100%)'
      : 'radial-gradient(90% 80% at 10% 10%, #eef2ff 0%, #f5f3ff 40%, #ffffff 100%)',
    color: isDark ? '#cbd5e1' : '#0f172a',
  };

  const cardStyle = {
    ...cardBaseStyle,
    backgroundColor: isDark ? 'rgba(2, 6, 23, 0.85)' : '#ffffff',
    boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.4)' : '0 10px 25px rgba(0,0,0,0.08)',
  };

  const logoStyle = {
    ...logoBaseStyle,
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
  };

  const titleStyle = {
    ...titleBaseStyle,
    backgroundImage: 'linear-gradient(135deg, #111827 0%, #4f46e5 50%, #7c3aed 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  };

  const subtitleStyle = {
    ...subtitleBaseStyle,
    color: isDark ? '#94a3b8' : '#475569',
  };

  const hintStyle = {
    ...hintBaseStyle,
    color: isDark ? '#93c5fd' : '#64748b',
  };

  const buttonStyle = {
    ...buttonBaseStyle,
  };

  return (
    <main style={containerStyle} role="main" aria-label="Welcome">
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{
          position: 'absolute',
          width: '420px',
          height: '420px',
          top: '-120px',
          right: '-120px',
          background: 'radial-gradient(50% 50% at 50% 50%, rgba(99,102,241,0.35) 0%, rgba(99,102,241,0) 70%)',
          filter: 'blur(2px)'
        }} />
        <div style={{
          position: 'absolute',
          width: '420px',
          height: '420px',
          bottom: '-140px',
          left: '-120px',
          background: 'radial-gradient(50% 50% at 50% 50%, rgba(124,58,237,0.35) 0%, rgba(124,58,237,0) 70%)',
          filter: 'blur(2px)'
        }} />
      </div>
      <section style={cardStyle} aria-label="Login card">
        <div style={logoStyle} aria-hidden="true">TMS</div>
        <header>
          <h1 style={titleStyle}>Welcome to TMS</h1>
          <p style={subtitleStyle}>Securely access your Transport Management dashboards</p>
        </header>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '8px', width: '100%' }} aria-label="Highlights">
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isDark ? '#cbd5e1' : '#334155' }}>
            <i className="pi pi-shield" style={{ color: '#16a34a' }} aria-hidden="true" /> Enterprise-grade SSO security
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isDark ? '#cbd5e1' : '#334155' }}>
            <i className="pi pi-chart-bar" style={{ color: '#2563eb' }} aria-hidden="true" /> Real-time operational insights
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isDark ? '#cbd5e1' : '#334155' }}>
            <i className="pi pi-truck" style={{ color: '#7c3aed' }} aria-hidden="true" /> Streamlined fleet and orders
          </li>
        </ul>
        <Button
          label={isLoggingIn ? 'Redirecting…' : 'Sign In'}
          icon={isLoggingIn ? 'pi pi-spin pi-spinner' : 'pi pi-sign-in'}
          className="p-button-primary p-button-rounded p-button-lg"
          aria-label="Sign In"
          onClick={handleLogin}
          style={buttonStyle}
          disabled={isLoggingIn}
          autoFocus
        />
        <div style={hintStyle}>{isLoggingIn ? 'Redirecting to login…' : 'Press Enter to sign in'}</div>
        <footer style={{ marginTop: '8px', fontSize: '12px', color: isDark ? '#64748b' : '#94a3b8' }}>
          By continuing, you agree to our privacy practices.
        </footer>
      </section>
    </main>
  );
};

export default LandingPage;


