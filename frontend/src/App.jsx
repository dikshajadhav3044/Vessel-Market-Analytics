
import { useState, useEffect, useCallback } from 'react';

import Login from './Login';
import Dashboard from './Dashboard';

import {
  clearTokens,
  setLogoutHandler
} from './api';


function App() {

  const [session, setSession] = useState(null);


  const handleLogin = (user, accessToken) => {

    setSession({
      user,
      accessToken
    });

  };


  const handleLogout = useCallback(() => {

    clearTokens();
    setSession(null);

  }, []);


  useEffect(() => {

    setLogoutHandler(handleLogout);

    return () => {
      setLogoutHandler(null);
    };

  }, [handleLogout]);


  if (!session) {

    return <Login onLogin={handleLogin} />;

  }


  return (

    <Dashboard
      user={session.user}
      accessToken={session.accessToken}
      onLogout={handleLogout}
    />

  );

}

export default App;
