import React from "react";
import { Link } from "react-router-dom";
import "../styles/Navbar.css";

const Navbar = () => {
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
              </div>
            </li>
          </ul>

          <div className="auth-buttons">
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
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
