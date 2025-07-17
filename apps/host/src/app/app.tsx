// App.js
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import SignupPage from '../components/SignupPage';
import MainFrame from '../components/MainFrame';
import { useAuth } from '@tms/shared';
import { ThemeProviderWrapper } from '@tms/shared';
// import LandingPage from "./components/LandingPage";

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

function App() {
  const { isLoggedin, token, keycloak, userInfo } = useAuth({
    kcUrl,
    kcRealm,
    kcClientId,
  });
  console.log('User info:', userInfo);

  if (!keycloak) {
    return <div>Loading...</div>; // Add a loading spinner or skeleton screen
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
                  userRoles={userInfo.roles}
                />
              ) : (
                <div>Redirecting to login...</div>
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
