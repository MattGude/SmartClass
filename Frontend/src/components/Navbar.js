import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";
import { BACKEND_URL } from "../config.js";


const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  // Check if the user is logged in
  useEffect(() => {
    const token = localStorage.getItem("email");
    if (token) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  const handleLogout = () => {
    // Remove the JWT token and any other stored user data from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("username");

    // Optionally, you can also clear any other relevant data (e.g., rememberMe)
    localStorage.removeItem("rememberMe");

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
            <li className="nav-item">
              <Link className="nav-link" to="/about">
                About Us
              </Link>
            </li>
            {/* Dropdown Menu */}
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
              >
                More
              </a>
              <div className="dropdown-menu">
                <Link className="dropdown-item" to="/contact">
                  Contact
                </Link>
                <Link className="dropdown-item" to="/faq">
                  FAQ
                </Link>
              </div>
            </li>
            {/* Temp Dashboard Dropdown */}
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
              >
                Temp Dashboard
              </a>
              <div className="dropdown-menu">
                <Link className="dropdown-item" to="/student-dashboard">
                  Student Dashboard
                </Link>
                <Link className="dropdown-item" to="/teacher-dashboard">
                  Teacher Dashboard
                </Link>
                <Link className="dropdown-item" to="/class-management">
                  Class Management
                </Link>
                {/* <Link className="dropdown-item" to="/live-class">
                  Live Class
                </Link> */}
              </div>
            </li>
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
                <Link to="/create-account" className="btn btn-primary">
                  Create Account
                </Link>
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
