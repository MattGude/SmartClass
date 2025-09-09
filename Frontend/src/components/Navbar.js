import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";
import { BACKEND_URL } from "../config.js";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const navigate = useNavigate();

  // Check if the user is logged in
  useEffect(() => {
    const token = localStorage.getItem("email");
    const rawUser = localStorage.getItem("user");
    const user = rawUser ? JSON.parse(rawUser) : null;
    const role = user?.base_role?.toLowerCase();
  
    if (token && role) {
      setIsLoggedIn(true);
      setUserRole(role);
    } else {
      setIsLoggedIn(false);
      setUserRole(null);
    }
  }, []);

  const handleLogout = () => {
    // Remove the JWT token and any other stored user data from localStorage
    localStorage.clear();
    // localStorage.removeItem("token");
    // localStorage.removeItem("email");
    // localStorage.removeItem("username");
    // localStorage.removeItem("classes");
    // localStorage.removeItem("id");
    // localStorage.removeItem("baseRole");
    // localStorage.removeItem("realName");
    // localStorage.removeItem("createdAt");
    // localStorage.removeItem("roles");

    // Optionally, you can also clear any other relevant data (e.g., rememberMe)
    localStorage.removeItem("rememberMe");
    localStorage.removeItem("user");

    // Redirect the user to the login page
    navigate("/");
    window.location.reload();
    console.log("Logged out successfully");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light fixed-top">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">
          SmartClass
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav mr-auto">
            {userRole === "student" && (
              <li className="nav-item">
                <Link className="nav-link" to="/student-dashboard">
                  Student Dashboard
                </Link>
              </li>
            )}
            {userRole === "professor" && (
              <li className="nav-item">
                <Link className="nav-link" to="/teacher-dashboard">
                  Teacher Dashboard
                </Link>
              </li>
            )}
          </ul>

          <div className="auth-buttons">
            {!isLoggedIn ? (
              <>
                <button
                  className="btn btn-outline-primary me-2"
                  data-bs-toggle="modal"
                  data-bs-target="#loginModal"
                >
                  Log In
                </button>
                <button
                  className="btn btn-primary"
                  data-bs-toggle="modal"
                  data-bs-target="#registrationModal"
                >
                  Create Account
                </button>
              </>
            ) : (
              <button onClick={handleLogout} className="btn btn-danger">
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
