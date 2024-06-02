import { useState } from "react";
import { supabase } from "../../lib/supaBaseClient";
import { useNavigate } from "react-router-dom";

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

import "./LoginScreen.css";

export const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signIn({ email, password });
    if (error) {
      alert("Error logging in: " + error.message);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="login-page">
      <div className="left-side">
        <h1>LOGIN PAGE</h1>
        <div className="logo-container">
          <img src="/assets/clearrailLogo.png" alt="login" />
        </div>
      </div>
      <div className="right-side">
        <div className="login-container">
          
        <h2>Login to your account</h2>
        <form onSubmit={handleLogin}>
          <div className="input-header">Email</div>
          <input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
          />
          <div className="input-header">Password
          <FontAwesomeIcon
            icon={showPassword ? faEye : faEyeSlash}
            onClick={(e) => {
              e.stopPropagation();
              setShowPassword(!showPassword)
              }}
            className="password-icon"
          />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
          />
          
          <button type="submit" className="button">
            Login
          </button>
        </form>
        </div>
      </div>
    </div>
  );
};
