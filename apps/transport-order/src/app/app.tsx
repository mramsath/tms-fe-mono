import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import LandingPage from 'mfe_host/LandingPage';
import TransportOrderAllTabs from '../components/TransportOrderAllTabs';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { LogoutButton, useAuth } from '@tms/shared';
// import LanguageSwitcher from 'mfe_host/LanguageSwitcher';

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
                <TransportOrderAllTabs />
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