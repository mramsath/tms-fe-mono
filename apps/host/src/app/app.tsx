// App.js
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import SignupPage from '../components/pages/SignupPage';
import MainFrame from '../components/layout/MainFrame';
import { useAuth, LandingPage, PageLoader } from '@tms/shared';
import { ThemeProviderWrapper } from '@tms/shared';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

function App() {
  // Use real Keycloak authentication
  const { isLoggedin, token, keycloak, userInfo } = useAuth({
    kcUrl,
    kcRealm,
    kcClientId,
  });
  
  console.log('User info:', userInfo);
  console.log('Keycloak config:', { kcUrl, kcRealm, kcClientId });

  if (!keycloak) {
    return (
      <ThemeProviderWrapper>
        <PageLoader message="Initializing authentication system..." />
      </ThemeProviderWrapper>
    );
  }

  return (
    <ThemeProviderWrapper>
      <BrowserRouter>
        <Routes>
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/unauthorized"
            element={<div>Unauthorized Access</div>}
          />
          <Route
            path="/"
            element={
              isLoggedin ? (
                <MainFrame
                  token={token}
                  keycloak={keycloak}
                  userInfo={userInfo}
                  userRoles={userInfo?.roles || []}
                />
              ) : (
                <LandingPage keycloak={keycloak} />
              )
            }
          />
          <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
      </BrowserRouter>
    </ThemeProviderWrapper>
  );
}

export default App;
