import { useState } from "react";
import { supabase } from "../../lib/supaBaseClient";
import { useNavigate } from "react-router-dom";
import "./LoginScreen.css";

export const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const { user, error } = await supabase.auth.signIn({ email, password });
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
          <div className="input-header">Password</div>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
          />
          <button type="submit" className="button">
            Login
          </button>
          <div className="additional-options">
            <div className="forgot-link">Forgot?</div>
            {/* <p>
              Don't have an account? <a href="/signup" className="signup-link">Sign up</a>
            </p> */}
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};
