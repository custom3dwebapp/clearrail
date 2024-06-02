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
