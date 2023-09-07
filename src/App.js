import Form from "./components/Form";
import Backend from "./components/Backend";
import { Routes, Route } from "react-router-dom";
import CustomQuote from "./components/CustomQuote";
import CanvasConfigurator from "./components/CanvasConfigurator";
import GlobalProvider from "./context/GlobalState";
import { useState } from "react";

function App() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  const correctPassword = "employeeCR^^2023##";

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

  const handleSubmit = () => {
    if (password === correctPassword) {
      setAuthenticated(true);
    } else {
      alert("Incorrect password");
      setPassword("");
    }
  };

  if (!authenticated) {
    return (
      <div style={containerStyle}>
        <h1>Please enter the password to view this page:</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />
        <button onClick={handleSubmit} style={buttonStyle}>
          Submit
        </button>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header"></header>
      <Routes>
        <Route index element={<GlobalProvider />} />
        <Route path="/dashboard" element={<Backend />} />
        <Route path="/CanvasConfigurator" element={<GlobalProvider />} />
        <Route path="/dashboard/custom" element={<CustomQuote />} />
      </Routes>
    </div>
  );
}

export default App;
