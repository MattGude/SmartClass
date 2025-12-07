import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from "../config.js";
import "../utils/handleLogin.js";
import { loginUser } from "../utils/handleLogin.js";
import '../styles/RegistrationModal.css'
const LoginModal = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate(); // Hook to navigate to other pages

  // Check if user is already logged in
  useEffect(() => {
    const rawUser = localStorage.getItem("user");
    const user = rawUser ? JSON.parse(rawUser) : null;
    const role = user?.base_role?.toLowerCase();


    // Bug NavBar checks login status. Always redirects when it finds a logged-in user.
    if (user && role) {
      let destination = "/";
      if (role === "student") {
        destination = "/student-dashboard";
      } else if (role === "professor") {
        destination = "/teacher-dashboard";
      } else if (role === "ta") {
        destination = "/ta-dashboard";
      }
      // navigate(destination);
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    console.log("Logging in with", email, password);
    const {user, destination, error } = await loginUser(email, password);
    if (error) {
      setError(error);
    } else {
      console.log("Login success! Navigating to:", destination);
      navigate(destination);
    }
  };

  return (
        <div className="modal fade" id="loginModal">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Login to SmartClass</h5>
                <button
                    type="button"
                    className="btn-close"
                    data-bs-dismiss="modal"
                >✕
                </button>
              </div>
              <div className="modal-body">
                {error && (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                )}
                <form onSubmit={handleLogin}>
                  <div className="form-group mb-3">
                    <label htmlFor="login-email">Email</label>
                    {/* Email input */}
                    <input
                        id="login-email"
                        type="email"
                        className="form-control input-modern"
                        required
                        placeholder="Enter email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="form-group mb-3">
                    <label htmlFor="login-password">Password</label>
                    {/* Password Input */}
                    <input
                        id="login-password"
                        type="password"
                        className="form-control input-modern"
                        required
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div className="form-check mb-3">
                    <input
                        id="login-remember"
                        type="checkbox"
                        className="form-check-input input-modern"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label htmlFor="login-remember" className="form-check-label">Remember me</label>
                  </div>
                  <button
                      type="submit"
                      className="btn btn-primary btn-modern-primary w-100"
                      onClick={handleLogin}
                  >
                    Login
                  </button>
                  <div className="text-center mt-3">
                    <hr/>
                    <p>or</p>
                    <a
                        href={`${BACKEND_URL}/api/auth/globus/login`}
                        className="btn btn-secondary btn-modern-secondary w-100"
                    >
                      <img
                          src="/globus-icon.png"
                          alt="Globus logo"
                          style={{width: "20px", marginRight: "8px", verticalAlign: "middle"}}
                      />
                      Login with Iowa State (Globus)
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )
};

export default LoginModal;
