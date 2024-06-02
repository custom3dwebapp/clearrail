import { useState, useEffect } from "react";
// import { useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";


import Form from "./components/Form";
import Backend from "./components/Backend";
import CustomQuote from "./components/CustomQuote";
import CanvasConfigurator from "./components/CanvasConfigurator";
import GlobalProvider from "./context/GlobalState";
import { supabase } from "./lib/supaBaseClient";
import  { LoginScreen } from "./components/LoginScreen/LoginScreen";

const containerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  height: "100vh",
  backgroundColor: "#2563EB",
  color: "white",
};

const inputStyle = {
  padding: "10px",
  margin: "10px",
  fontSize: "16px",
  color: "#2563EB", // Added this line to change input text color to black
};

const buttonStyle = {
  padding: "10px 20px",
  fontSize: "16px",
  backgroundColor: "white",
  color: "#2563EB",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};

function App() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const navigate = useNavigate();
  // const correctPassword = "clearrail@98899";


  // const handleSubmit = () => {
  //   if (password === correctPassword) {
  //     setAuthenticated(true);
  //   } else {
  //     alert("Incorrect password");
  //     setPassword("");
  //   }
  // };

  // if (!authenticated) {
  //   return (
  //     <div style={containerStyle}>
  //       <h1>Please enter the password to view this page:</h1>
  //       <input
  //         type="password"
  //         value={password}
  //         onChange={(e) => setPassword(e.target.value)}
  //         style={inputStyle}
  //       />
  //       <button onClick={handleSubmit} style={buttonStyle}>
  //         Submit
  //       </button>
  //     </div>
  //   );
  // }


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
