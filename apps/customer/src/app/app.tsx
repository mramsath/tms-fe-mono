import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import CustomerPage from './components/Customer/CustomerPage';
// // import LandingPage from 'mfe_host/LandingPage';

// import LanguageSwitcher from '../components/Customer/LanguageSwitcher';
import { LogoutButton, useAuth } from '@tms/shared';
import LanguageSwitcher from '../components/Customer/LanguageSwitcher';
import CustomerPage from '../components/Customer/CustomerPage';

//kc configs
  const kcUrl = import.meta.env.VITE_KC_URL;
  const kcRealm = import.meta.env.VITE_KC_REALM;
  const kcClientId = import.meta.env.VITE_KC_CLIENTID;

const App = () => {
  const { isLoggedin, keycloak } = useAuth({kcUrl, kcRealm, kcClientId});

  if (!keycloak) {
    return <div>Loading...</div>; // Add a loading spinner or skeleton screen
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isLoggedin ? (
              <div>
                <LanguageSwitcher />
                <LogoutButton keycloak={keycloak} /> {/* Render LogoutButton */}
                <CustomerPage />
              </div>
            ) : (
              // <LandingPage keycloak={keycloak} />
              <div>Redirecting to login...</div>
            )
          }
        />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
};

export default App;