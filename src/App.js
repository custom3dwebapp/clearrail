import { useState, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

import Backend from "./components/Backend";
import CustomQuote from "./components/CustomQuote";
import GlobalProvider from "./context/GlobalState";
import { supabase } from "./lib/supaBaseClient";
import  { LoginScreen } from "./components/LoginScreen/LoginScreen";


function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const navigate = useNavigate();

 useEffect(() => {
    const session = supabase.auth.session();
    setAuthenticated(!!session);

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthenticated(!!session);
      if (!session) {
        navigate("/login");
      }
    });

    return () => {
      authListener.unsubscribe();
    };
  }, [navigate]);

  useEffect(() => {
    const handleSession = async () => {
      const session = supabase.auth.session();

      if (session) {
        const { expires_at } = session;
        const currentTime = Math.floor(Date.now() / 1000);

        // Calculate remaining time
        const remainingTime = expires_at - currentTime - 3100;

        if (remainingTime <= 0) {
          // Session has already expired
          await supabase.auth.signOut();
          alert('Session expired. Please log in again.');
        } else {
          // Set a timeout to log out when session expires
          setTimeout(async () => {
            await supabase.auth.signOut();
            alert('Session expired. Please log in again.');
          }, remainingTime * 1000);
        }
      }
    };

    handleSession();
  }, []);

  if (!authenticated) {
    return <LoginScreen />;
  }



  return (
    <div className="App">
      <header className="App-header"></header>
      <Routes>
        <Route index element={<GlobalProvider />} />
        <Route path="/dashboard" element={<Backend />} />
        <Route path="/CanvasConfigurator" element={<GlobalProvider />} />
        <Route path="/dashboard/custom" element={<CustomQuote />} />
        <Route path="/login" element={<LoginScreen />} />
      </Routes>
    </div>
  );
}

export default App;
